
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Layout from "./components/Layout";
import "./AddIssuedBook.css";
import PageTitle from "./components/PageTitle";
import { showSuccess, showError } from "./utils/toast";

const API_URL = "http://localhost:5000/api/books/issued-books";

function AddIssuedBook() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    userId: "",
    userType: "",
    bookId: "",
    issuedDate: "",
    dueDate: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.userId.trim() ||
      !formData.userType ||
      !formData.bookId.trim() ||
      !formData.issuedDate ||
      !formData.dueDate
    ) {
      showError("Please fill in all fields.");
      return;
    }

    if (new Date(formData.dueDate) < new Date(formData.issuedDate)) {
      showError("Due date cannot be before the issue date.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(API_URL, {
        userId: formData.userId.trim(),
        userType: formData.userType,
        bookId: formData.bookId.trim(),
        issuedDate: formData.issuedDate,
        dueDate: formData.dueDate,
      });

      if (response.data.success) {
        showSuccess("Book issued successfully!");

        navigate("/view-issued-books");
      } else {
        showError(response.data.message || "Unable to issue book.");
      }
    } catch (error) {
      console.error("Issue Book Error:", error);

      showError(
        error.response?.data?.message ||
          "Unable to issue book. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="issue-book-page">
        <PageTitle
  section="Library"
  title="Issue Book"
/>

        <div className="issue-book-card">
          <div className="issue-book-card-header">
            Issue Book
          </div>

          <form onSubmit={handleSubmit}>
            <div className="issue-book-form-grid">
              <div className="issue-book-field">
                <label htmlFor="userId">User Id</label>
                <input
                  type="text"
                  id="userId"
                  name="userId"
                  value={formData.userId}
                  onChange={handleChange}
                  placeholder="Enter User ID"
                />
              </div>

              <div className="issue-book-field">
                <label htmlFor="userType">User Type</label>
                <select
                  id="userType"
                  name="userType"
                  value={formData.userType}
                  onChange={handleChange}
                >
                  <option value="">Select</option>
                  <option value="Student">Student</option>
                  <option value="Teacher">Teacher</option>
                </select>
              </div>

              <div className="issue-book-field">
                <label htmlFor="bookId">Book Id</label>
                <input
                  type="text"
                  id="bookId"
                  name="bookId"
                  value={formData.bookId}
                  onChange={handleChange}
                  placeholder="Enter Book ID"
                />
              </div>

              <div className="issue-book-field">
                <label htmlFor="issuedDate">Issue Date</label>
                <input
                  type="date"
                  id="issuedDate"
                  name="issuedDate"
                  value={formData.issuedDate}
                  onChange={handleChange}
                />
              </div>

              <div className="issue-book-field">
                <label htmlFor="dueDate">Due Date</label>
                <input
                  type="date"
                  id="dueDate"
                  name="dueDate"
                  value={formData.dueDate}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="issue-book-submit-container">
              <button
                type="submit"
                className="issue-book-submit-btn"
                disabled={loading}
              >
                {loading ? "Issuing..." : "Issue Book"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}

export default AddIssuedBook;
