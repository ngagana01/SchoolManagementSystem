
import React, { useEffect, useState } from "react";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import "./ManageSalary.css";
import {
  showSuccess,
  showError,
  showWarning,
} from "./utils/toast";

const today = new Date();
const localToday = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0"),
].join("-");

const monthOptions = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];

const formatCurrency = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

const formatDate = (date) => {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("en-IN");
};

function ManageSalary() {
  const [employees, setEmployees] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  

  const [form, setForm] = useState({
    employeeId: "",
    month: String(today.getMonth() + 1),
    year: String(today.getFullYear()),
    amount: "",
    paymentDate: localToday,
    paymentMethod: "Bank Transfer",
    remarks: "",
  });

  useEffect(() => {
    fetchPageData();
  }, []);

  const fetchPageData = async () => {
    try {
      setLoading(true);
    

      const [employeeResponse, paymentResponse] = await Promise.all([
        api.get("/employees"),
        api.get("/salaries"),
      ]);

      const employeeList =
        employeeResponse.data.data ||
        employeeResponse.data.employees ||
        [];

      const paymentList =
        paymentResponse.data.data ||
        paymentResponse.data.payments ||
        [];

      setEmployees(employeeList);
      setPayments(paymentList);
    } catch (err) {
      console.error("Manage salary loading error:", err);
      showError(
        err.response?.data?.message ||
          "Unable to load employees and salary payments."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name === "employeeId") {
      const selectedEmployee = employees.find(
        (employee) => employee._id === value
      );

      if (selectedEmployee) {
        setForm((previous) => ({
          ...previous,
          employeeId: value,
          amount: String(selectedEmployee.monthlySalary || ""),
        }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    

    if (!form.employeeId || !form.amount || !form.paymentDate) {
      showWarning("Please fill in all required fields.");
      return;
    }

    if (Number(form.amount) <= 0) {
      showWarning("Payment amount must be greater than zero.");
      return;
    }

    try {
      setSaving(true);

      const response = await api.post("/salaries", {
        ...form,
        month: Number(form.month),
        year: Number(form.year),
        amount: Number(form.amount),
      });

      showSuccess(
        response.data.message || "Salary payment recorded successfully."
      );

      setForm((previous) => ({
        ...previous,
        amount: "",
        remarks: "",
      }));

      await fetchPageData();
    } catch (err) {
      console.error("Save salary payment error:", err);

      showError(
        err.response?.data?.message ||
          "Unable to record salary payment."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="manage-salary-page">
          <PageTitle title="Manage Salary" />
          <div className="manage-salary-loading">
            <div className="spinner-border text-primary" />
            <p>Loading salary details...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="manage-salary-page">
        <PageTitle title="Manage Salary" />

        <div className="salary-form-card">
          <h4>Record Salary Payment</h4>

          

          <form onSubmit={handleSubmit}>
            <div className="salary-form-grid">
              <div className="salary-form-group">
                <label>Employee *</label>
                <select
                  name="employeeId"
                  className="form-select"
                  value={form.employeeId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Employee</option>

                  {employees
                    .filter((employee) => employee.isActive !== false)
                    .map((employee) => (
                      <option key={employee._id} value={employee._id}>
                        {employee.name} ({employee.employeeId})
                      </option>
                    ))}
                </select>
              </div>

              <div className="salary-form-group">
                <label>Salary Month *</label>
                <select
                  name="month"
                  className="form-select"
                  value={form.month}
                  onChange={handleChange}
                  required
                >
                  {monthOptions.map((month, index) => (
                    <option key={month} value={index + 1}>
                      {month}
                    </option>
                  ))}
                </select>
              </div>

              <div className="salary-form-group">
                <label>Year *</label>
                <input
                  type="number"
                  name="year"
                  className="form-control"
                  min="2000"
                  max="2100"
                  value={form.year}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="salary-form-group">
                <label>Payment Amount (₹) *</label>
                <input
                  type="number"
                  name="amount"
                  className="form-control"
                  min="0.01"
                  step="0.01"
                  placeholder="Enter amount"
                  value={form.amount}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="salary-form-group">
                <label>Payment Date *</label>
                <input
                  type="date"
                  name="paymentDate"
                  className="form-control"
                  value={form.paymentDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="salary-form-group">
                <label>Payment Method *</label>
                <select
                  name="paymentMethod"
                  className="form-select"
                  value={form.paymentMethod}
                  onChange={handleChange}
                >
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="UPI">UPI</option>
                  <option value="Cash">Cash</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="salary-form-group salary-remarks">
                <label>Remarks</label>
                <textarea
                  name="remarks"
                  className="form-control"
                  rows="3"
                  placeholder="Optional remarks"
                  value={form.remarks}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="salary-form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Salary Payment"}
              </button>
            </div>
          </form>
        </div>

        <div className="salary-payments-card">
          <h4>Salary Payment Records</h4>

          {payments.length === 0 ? (
            <div className="salary-no-records">
              No salary payments have been recorded yet.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table manage-salary-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Employee ID</th>
                    <th>Salary Month</th>
                    <th>Payment Date</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Remarks</th>
                  </tr>
                </thead>

                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment._id}>
                      <td>{payment.employee?.name || "-"}</td>
                      <td>{payment.employee?.employeeId || "-"}</td>
                      <td>
                        {monthOptions[Number(payment.month) - 1]}{" "}
                        {payment.year}
                      </td>
                      <td>{formatDate(payment.paymentDate)}</td>
                      <td>{formatCurrency(payment.amount)}</td>
                      <td>{payment.paymentMethod}</td>
                      <td>{payment.remarks || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default ManageSalary;
