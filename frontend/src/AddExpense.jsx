
import React, { useState } from "react";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import "./AddExpense.css";
import { showSuccess, showError } from "./utils/toast";

function AddExpense() {
  const [formData, setFormData] = useState({
    expenseTitle: "",
    category: "",
    description: "",
    amount: "",
    expenseDate: new Date().toLocaleDateString("en-CA"),
    paidTo: "",
    paymentMethod: "",
  });

  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      if (receipt) {
        data.append("receipt", receipt);
      }

      const response = await api.post("/expenses", data);

      showSuccess(
        response.data.message || "Expense added successfully!"
      );

      setFormData({
        expenseTitle: "",
        category: "",
        description: "",
        amount: "",
        expenseDate: new Date().toLocaleDateString("en-CA"),
        paidTo: "",
        paymentMethod: "",
      });

      setReceipt(null);

      const fileInput = document.getElementById("expenseReceipt");

      if (fileInput) {
        fileInput.value = "";
      }
    } catch (err) {
      showError(
        err.response?.data?.message ||
        "Unable to add expense. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="add-expense-page">

        <PageTitle title="Add Expense" />

        <div className="expense-form-card">

          <div className="expense-form-heading">
            <h4>Add New Expense</h4>
            <p>Enter the details of the school expense.</p>
          </div>

          {message && (
            <div className="alert alert-success">
              {message}
            </div>
          )}

          {error && (
            <div className="alert alert-danger">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="row">

              <div className="col-md-6 mb-3">
                <label>Expense Title *</label>
                <input
                  type="text"
                  className="form-control"
                  name="expenseTitle"
                  value={formData.expenseTitle}
                  onChange={handleChange}
                  placeholder="Enter expense title"
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label>Expense Category *</label>
                <select
                  className="form-select"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Category</option>
                  {[
                    "Salary",
                    "Electricity",
                    "Water",
                    "Maintenance",
                    "Stationery",
                    "Transportation",
                    "Furniture",
                    "Equipment",
                    "Events",
                    "Internet",
                    "Other",
                  ].map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label>Amount (₹) *</label>
                <input
                  type="number"
                  className="form-control"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  placeholder="Enter amount"
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label>Expense Date *</label>
                <input
                  type="date"
                  className="form-control"
                  name="expenseDate"
                  value={formData.expenseDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label>Paid To / Vendor Name</label>
                <input
                  type="text"
                  className="form-control"
                  name="paidTo"
                  value={formData.paidTo}
                  onChange={handleChange}
                  placeholder="Enter vendor or recipient name"
                />
              </div>

              <div className="col-md-6 mb-3">
                <label>Payment Method *</label>
                <select
                  className="form-select"
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Payment Method</option>
                  {[
                    "Cash",
                    "UPI",
                    "Bank Transfer",
                    "Cheque",
                    "Card",
                    "Other",
                  ].map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12 mb-3">
                <label>Description</label>
                <textarea
                  className="form-control"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter expense description"
                  rows="3"
                />
              </div>

              <div className="col-12 mb-3">
                <label>Upload Receipt (Optional)</label>
                <input
                  type="file"
                  id="expenseReceipt"
                  className="form-control"
                  accept="image/*,.pdf"
                  onChange={(e) =>
                    setReceipt(e.target.files[0] || null)
                  }
                />
                <small className="text-muted">
                  Upload an image or PDF receipt.
                </small>
              </div>

            </div>

            <div className="expense-form-actions">

              <button
                type="submit"
                className="btn expense-save-btn"
                disabled={loading}
              >
                {loading ? "Saving..." : "Save Expense"}
              </button>

              <button
                type="button"
                className="btn expense-cancel-btn"
                onClick={() => {
                  setFormData({
                    expenseTitle: "",
                    category: "",
                    description: "",
                    amount: "",
                    expenseDate: new Date().toLocaleDateString("en-CA"),
                    paidTo: "",
                    paymentMethod: "",
                  });
                  setReceipt(null);
                  setMessage("");
                  setError("");
                  document.getElementById("expenseReceipt").value = "";
                }}
              >
                Clear Form
              </button>

            </div>

          </form>

        </div>
      </div>
    </Layout>
  );
}

export default AddExpense;
