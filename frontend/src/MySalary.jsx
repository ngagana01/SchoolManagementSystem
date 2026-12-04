
import React, { useEffect, useState } from "react";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import "./MySalary.css";
import { showError } from "./utils/toast";

const formatCurrency = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getMonthName = (month) =>
  new Date(2000, month - 1).toLocaleString("en-IN", {
    month: "long",
  });

function MySalary() {
  const [salaryData, setSalaryData] = useState(null);
  const [loading, setLoading] = useState(true);
  

  useEffect(() => {
    fetchMySalary();
  }, []);

  const fetchMySalary = async () => {
  try {
    setLoading(true);

    const response = await api.get("/salaries/my");

    if (response.data.success) {
      setSalaryData(response.data);
    } else {
      setSalaryData(null);

      showError(
        response.data.message || "Unable to load salary details."
      );
    }
  } catch (err) {
    console.error("My salary error:", err);

    setSalaryData(null);

    showError(
      err.response?.data?.message ||
        "Unable to load salary details. Please try again."
    );
  } finally {
    setLoading(false);
  }
};
  if (loading) {
    return (
      <Layout>
        <div className="my-salary-page">
          <PageTitle title="My Salary" />
          <div className="salary-loading">
            <div className="spinner-border text-primary" />
            <p>Loading salary details...</p>
          </div>
        </div>
      </Layout>
    );
  }
  if (!salaryData) {
  return (
    <Layout>
      <div className="my-salary-page">
        <PageTitle title="My Salary" />

        <div className="salary-error">
          <p>Salary details are currently unavailable.</p>

          <button
            type="button"
            className="btn btn-primary"
            onClick={fetchMySalary}
          >
            <i className="bi bi-arrow-clockwise me-2" />
            Try Again
          </button>
        </div>
      </div>
    </Layout>
  );
}

  // if (error) {
  //   return (
  //     <Layout>
  //       <div className="my-salary-page">
  //         <PageTitle title="My Salary" />

  //         <div className="salary-error">
  //           <p>{error}</p>
  //           <button
  //             className="btn btn-primary"
  //             onClick={fetchMySalary}
  //           >
  //             Try Again
  //           </button>
  //         </div>
  //       </div>
  //     </Layout>
  //   );
  // }

  const employee = salaryData.employee;
  const summary = salaryData.summary;
  const monthlyHistory = salaryData.monthlyHistory || [];
  const paymentHistory = salaryData.paymentHistory || [];

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const currentMonthPaid = paymentHistory
    .filter(
      (payment) =>
        Number(payment.month) === currentMonth &&
        Number(payment.year) === currentYear
    )
    .reduce((total, payment) => total + Number(payment.amount || 0), 0);

  const currentMonthPending = Math.max(
    0,
    Number(employee.monthlySalary || 0) - currentMonthPaid
  );

  return (
    <Layout>
      <div className="my-salary-page">
        <PageTitle title="My Salary" />

        {/* Employee Details */}
        <div className="salary-profile">
          <div className="salary-profile-icon">
            <i className="bi bi-person-badge" />
          </div>

          <div>
            <h4>{employee.name}</h4>
            <p>
              Employee ID: {employee.employeeId} |
              {" "}{employee.designation}
            </p>
          </div>
        </div>

        {/* Salary Summary */}
        <div className="salary-summary-grid">
          <div className="salary-summary-card">
            <div className="salary-card-icon purple">
              <i className="bi bi-wallet2" />
            </div>
            <div>
              <p>Monthly Salary</p>
              <h3>{formatCurrency(employee.monthlySalary)}</h3>
            </div>
          </div>

          <div className="salary-summary-card">
            <div className="salary-card-icon green">
              <i className="bi bi-cash-stack" />
            </div>
            <div>
              <p>Total Salary Paid</p>
              <h3>{formatCurrency(summary.totalPaid)}</h3>
            </div>
          </div>

<div className="salary-summary-card">
  <div className="salary-card-icon orange">
    <i className="bi bi-hourglass-split" />
  </div>

  <div>
    <p>Total Salary Pending</p>
    <h3>{formatCurrency(summary.totalPending)}</h3>
  </div>
</div>


          <div className="salary-summary-card">
            <div className="salary-card-icon orange">
              <i className="bi bi-hourglass-split" />
            </div>
            <div>
              <p>Current Month Pending</p>
              <h3>{formatCurrency(currentMonthPending)}</h3>
            </div>
          </div>

          <div className="salary-summary-card">
            <div className="salary-card-icon blue">
              <i className="bi bi-check-circle" />
            </div>
            <div>
              <p>Current Month Paid</p>
              <h3>{formatCurrency(currentMonthPaid)}</h3>
            </div>
          </div>
        </div>

        {/* Monthly Salary Summary */}
        <div className="salary-section">
          <h4>Monthly Salary Summary</h4>

          {monthlyHistory.length === 0 ? (
            <div className="salary-empty">
              No salary payments have been recorded yet.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table salary-table">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Expected Salary</th>
                    <th>Paid Amount</th>
                    <th>Pending Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {monthlyHistory.map((item, index) => (
                    <tr key={`${item.year}-${item.month}-${index}`}>
                      <td>
                        {getMonthName(item.month)} {item.year}
                      </td>
                      <td>{formatCurrency(item.monthlySalary)}</td>
                      <td>{formatCurrency(item.paidAmount)}</td>
                      <td>{formatCurrency(item.pendingAmount)}</td>
                      <td>
                        <span
                          className={`salary-status ${
                            item.status?.toLowerCase()
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Individual Payment History */}
        <div className="salary-section">
          <h4>Salary Payment History</h4>

          {paymentHistory.length === 0 ? (
            <div className="salary-empty">
              No payment transactions available.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table salary-table">
                <thead>
                  <tr>
                    <th>Payment Date</th>
                    <th>Salary Month</th>
                    <th>Amount</th>
                    <th>Payment Method</th>
                    <th>Remarks</th>
                  </tr>
                </thead>

                <tbody>
                  {paymentHistory.map((payment) => (
                    <tr key={payment._id}>
                      <td>{formatDate(payment.paymentDate)}</td>
                      <td>
                        {getMonthName(payment.month)} {payment.year}
                      </td>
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

        <div className="salary-refresh">
          <button
            className="btn btn-outline-primary"
            onClick={fetchMySalary}
          >
            <i className="bi bi-arrow-clockwise me-2" />
            Refresh Salary Details
          </button>
        </div>
      </div>
    </Layout>
  );
}

export default MySalary;
