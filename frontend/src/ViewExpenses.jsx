
import React, { useEffect, useMemo, useState } from "react";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import "./ViewExpenses.css";
import { Link } from "react-router-dom";
import { showSuccess, showError } from "./utils/toast";

const categories = [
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
];

const paymentMethods = [
  "Cash",
  "UPI",
  "Bank Transfer",
  "Cheque",
  "Card",
  "Other",
];

const formatDate = (date) => {
  if (!date) return "";
  const d = new Date(date);
  const localDate = new Date(
    d.getTime() - d.getTimezoneOffset() * 60000
  );
  return localDate.toISOString().split("T")[0];
};

const formatCurrency = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

function ViewExpenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [editingExpense, setEditingExpense] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState("");

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/expenses");

      setExpenses(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load expenses."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  // Calculate totals using all expenses
  const totalExpenses = useMemo(
    () =>
      expenses.reduce(
        (total, expense) => total + Number(expense.amount || 0),
        0
      ),
    [expenses]
  );

  const currentMonthExpenses = useMemo(() => {
    const now = new Date();

    return expenses
      .filter((expense) => {
        const date = new Date(expense.expenseDate);

        return (
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        );
      })
      .reduce(
        (total, expense) => total + Number(expense.amount || 0),
        0
      );
  }, [expenses]);

  // Search and filter
  const filteredExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        expense.expenseTitle?.toLowerCase().includes(searchText) ||
        expense.paidTo?.toLowerCase().includes(searchText) ||
        expense.description?.toLowerCase().includes(searchText);

      const matchesCategory =
        !categoryFilter || expense.category === categoryFilter;

      const expenseDate = formatDate(expense.expenseDate);

      const matchesStart =
        !startDate || expenseDate >= startDate;

      const matchesEnd =
        !endDate || expenseDate <= endDate;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStart &&
        matchesEnd
      );
    });
  }, [expenses, search, categoryFilter, startDate, endDate]);

  // Delete expense
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/expenses/${id}`);

      setExpenses((prev) =>
        prev.filter((expense) => expense._id !== id)
      );

      showSuccess("Expense deleted successfully.");
    } catch (err) {
      showError(
        err.response?.data?.message ||
        "Unable to delete expense."
      );
    }
  };

  // Open edit form
  const handleEdit = (expense) => {
    setEditingExpense({
      _id: expense._id,
      expenseTitle: expense.expenseTitle || "",
      category: expense.category || "",
      description: expense.description || "",
      amount: expense.amount || "",
      expenseDate: formatDate(expense.expenseDate),
      paidTo: expense.paidTo || "",
      paymentMethod: expense.paymentMethod || "",
    });

    setEditError("");
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditingExpense((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Update expense
  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setEditError("");

      const { _id, ...updatedData } = editingExpense;

      await api.put(`/expenses/${_id}`, updatedData);

      setEditingExpense(null);

      await fetchExpenses();

      showSuccess("Expense updated successfully!");
    } catch (err) {
      showError(
        err.response?.data?.message ||
        "Unable to update expense."
      );
    } finally {
      setSaving(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("");
    setStartDate("");
    setEndDate("");
  };

  return (
    <Layout>
      <div className="view-expenses-page">

        <PageTitle title="View All Expenses" />
        <div className="d-flex justify-content-end mb-3">
  <Link to="/add-expense" className="btn btn-primary">
    <i className="bi bi-plus-circle me-2"></i>
    Add Expense
  </Link>
</div>

        {/* Summary Cards */}
        <div className="row expense-summary-row">

          <div className="col-md-6 mb-3">
            <div className="expense-summary-card">
              <div>
                <p>Total Expenses</p>
                <h3>{formatCurrency(totalExpenses)}</h3>
              </div>
              <div className="expense-summary-icon purple">
                <i className="bi bi-wallet2"></i>
              </div>
            </div>
          </div>
          

          <div className="col-md-6 mb-3">
            <div className="expense-summary-card">
              <div>
                <p>This Month</p>
                <h3>{formatCurrency(currentMonthExpenses)}</h3>
              </div>
              <div className="expense-summary-icon orange">
                <i className="bi bi-calendar-month"></i>
              </div>
            </div>
          </div>

        </div>

        {/* Expense Table */}
        <div className="expense-table-card">

          <div className="expense-table-heading">
            <div>
              <h4>Expense Records</h4>
              <p>Manage all recorded school expenses.</p>
            </div>

            <button
              className="btn expense-refresh-btn"
              onClick={fetchExpenses}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise"></i> Refresh
            </button>
          </div>

          {error && (
            <div className="alert alert-danger">{error}</div>
          )}

          {/* Filters */}
          <div className="expense-filters">

            <div className="expense-search">
              <i className="bi bi-search"></i>
              <input
                type="text"
                className="form-control"
                placeholder="Search expense or vendor..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <input
              type="date"
              className="form-control"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              title="Start date"
            />

            <input
              type="date"
              className="form-control"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              title="End date"
            />

            <button
              className="btn expense-clear-btn"
              onClick={clearFilters}
            >
              Clear
            </button>

          </div>

          {/* Table */}
          <div className="table-responsive">

            <table className="table expense-table">

              <thead>
                <tr>
                  <th>#</th>
                  <th>Expense Title</th>
                  <th>Category</th>
                  <th>Paid To</th>
                  <th>Date</th>
                  <th>Payment</th>
                  <th>Amount</th>
                  <th>Receipt</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (
                  <tr>
                    <td colSpan="9" className="text-center py-4">
                      Loading expenses...
                    </td>
                  </tr>
                ) : filteredExpenses.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="text-center py-4">
                      No expenses found.
                    </td>
                  </tr>
                ) : (
                  filteredExpenses.map((expense, index) => (
                    <tr key={expense._id}>

                      <td>{index + 1}</td>

                      <td>
                        <strong>{expense.expenseTitle}</strong>
                        {expense.description && (
                          <small className="expense-description">
                            {expense.description}
                          </small>
                        )}
                      </td>

                      <td>
                        <span className="expense-category">
                          {expense.category}
                        </span>
                      </td>

                      <td>{expense.paidTo || "-"}</td>

                      <td>
                        {new Date(
                          expense.expenseDate
                        ).toLocaleDateString("en-IN")}
                      </td>

                      <td>{expense.paymentMethod}</td>

                      <td>
                        <strong>
                          {formatCurrency(expense.amount)}
                        </strong>
                      </td>

                      <td>
                        {expense.receipt ? (
                          <a
                            href={`http://localhost:5000${expense.receipt}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View
                          </a>
                        ) : (
                          "-"
                        )}
                      </td>

                      <td>
                        <div className="expense-action-buttons">

                          <button
                            className="btn expense-edit-btn"
                            title="Edit"
                            onClick={() => handleEdit(expense)}
                          >
                            <i className="bi bi-pencil-square"></i>
                          </button>

                          <button
                            className="btn expense-delete-btn"
                            title="Delete"
                            onClick={() =>
                              handleDelete(expense._id)
                            }
                          >
                            <i className="bi bi-trash"></i>
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))
                )}

              </tbody>

              {!loading && filteredExpenses.length > 0 && (
                <tfoot>
                  <tr>
                    <td colSpan="6" className="text-end">
                      <strong>Filtered Total:</strong>
                    </td>
                    <td colSpan="3">
                      <strong>
                        {formatCurrency(
                          filteredExpenses.reduce(
                            (total, expense) =>
                              total + Number(expense.amount || 0),
                            0
                          )
                        )}
                      </strong>
                    </td>
                  </tr>
                </tfoot>
              )}

            </table>

          </div>

          <div className="expense-record-count">
            Showing {filteredExpenses.length} of {expenses.length} records
          </div>

        </div>

        {/* Edit Expense Modal */}
        {editingExpense && (
          <div className="expense-modal-overlay">

            <div className="expense-edit-modal">

              <div className="expense-modal-heading">
                <h4>Edit Expense</h4>

                <button
                  type="button"
                  onClick={() => setEditingExpense(null)}
                >
                  &times;
                </button>
              </div>

              {editError && (
                <div className="alert alert-danger">
                  {editError}
                </div>
              )}

              <form onSubmit={handleUpdate}>

                <div className="row">

                  <div className="col-md-6 mb-3">
                    <label>Expense Title *</label>
                    <input
                      className="form-control"
                      name="expenseTitle"
                      value={editingExpense.expenseTitle}
                      onChange={handleEditChange}
                      required
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label>Category *</label>
                    <select
                      className="form-select"
                      name="category"
                      value={editingExpense.category}
                      onChange={handleEditChange}
                      required
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-6 mb-3">
                    <label>Amount *</label>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      className="form-control"
                      name="amount"
                      value={editingExpense.amount}
                      onChange={handleEditChange}
                      required
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label>Expense Date *</label>
                    <input
                      type="date"
                      className="form-control"
                      name="expenseDate"
                      value={editingExpense.expenseDate}
                      onChange={handleEditChange}
                      required
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label>Paid To</label>
                    <input
                      className="form-control"
                      name="paidTo"
                      value={editingExpense.paidTo}
                      onChange={handleEditChange}
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label>Payment Method *</label>
                    <select
                      className="form-select"
                      name="paymentMethod"
                      value={editingExpense.paymentMethod}
                      onChange={handleEditChange}
                      required
                    >
                      {paymentMethods.map((method) => (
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
                      rows="3"
                      value={editingExpense.description}
                      onChange={handleEditChange}
                    />
                  </div>

                </div>

                <div className="expense-modal-actions">

                  <button
                    type="button"
                    className="btn expense-modal-cancel"
                    onClick={() => setEditingExpense(null)}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn expense-modal-save"
                    disabled={saving}
                  >
                    {saving ? "Updating..." : "Update Expense"}
                  </button>

                </div>

              </form>

            </div>
          </div>
        )}

      </div>
    </Layout>
  );
}

export default ViewExpenses;
