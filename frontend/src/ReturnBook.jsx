
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Layout from "./components/Layout";
import "./ReturnBook.css";
import PageTitle from "./components/PageTitle";
import {
  showSuccess,
  showError,
  showWarning,
} from "./utils/toast";

const API_URL = "http://localhost:5000/api/books/issued-books";

function ReturnBook() {
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);

  const [formData, setFormData] = useState({
    returnDate: "",
    fine: "0",
  });

 const fetchIssuedBooks = async () => {
  try {
    setLoading(true);

    const response = await axios.get(API_URL);

    setIssuedBooks(response.data.data || []);
  } catch (error) {
    console.error("Fetch Issued Books Error:", error);

    showError(
      error.response?.data?.message ||
        "Unable to load issued books."
    );
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchIssuedBooks();
  }, []);

  const filteredBooks = useMemo(() => {
    const value = search.toLowerCase();

    return issuedBooks.filter((book) =>
      [
        book.userId,
        book.userType,
        book.bookId,
        book.status,
      ].some((field) =>
        String(field || "").toLowerCase().includes(value)
      )
    );
  }, [issuedBooks, search]);

  const handleSelectBook = (book) => {
    if (book.status !== "Issued") {
      showWarning("This book has already been returned.");
      return;
    }

    setSelectedBook(book);

    setFormData({
      returnDate: new Date().toISOString().split("T")[0],
      fine: "0",
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedBook) {
      showWarning("Please select an issued book from the table.");
      return;
    }

    if (!formData.returnDate) {
      showWarning("Please select the return date.");
      return;
    }

    if (Number(formData.fine) < 0 || !Number.isFinite(Number(formData.fine))) {
      showWarning("Please enter a valid fine amount.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await axios.put(
        `${API_URL}/${selectedBook._id}/return`,
        {
          returnDate: formData.returnDate,
          fine: Number(formData.fine),
        }
      );

      showSuccess(response.data.message || "Book returned successfully!");

      setSelectedBook(null);
      setFormData({ returnDate: "", fine: "0" });

      await fetchIssuedBooks();
    } catch (error) {
      console.error("Return Book Error:", error);

      showError(
        error.response?.data?.message ||
          "Unable to return book."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN");
  };

  return (
    <Layout>
      <div className="return-book-page">

        {/* <div className="return-book-breadcrumb">
          Library / Return Book
        </div> */}
        <PageTitle
  section="Library"
  title="Return Book"
/>

        <div className="return-book-card">
          <div className="return-book-card-header">
            Return Book
          </div>

          <form onSubmit={handleSubmit}>
            <div className="return-book-form-grid">

              <div className="return-book-field">
                <label>User Id</label>
                <input
                  type="text"
                  value={selectedBook?.userId || ""}
                  placeholder="Select a book below"
                  readOnly
                />
              </div>

              <div className="return-book-field">
                <label>User Type</label>
                <input
                  type="text"
                  value={selectedBook?.userType || ""}
                  placeholder="Select"
                  readOnly
                />
              </div>

              <div className="return-book-field">
                <label>Book Id</label>
                <input
                  type="text"
                  value={selectedBook?.bookId || ""}
                  placeholder="Select a book below"
                  readOnly
                />
              </div>

              <div className="return-book-field">
                <label>Issue Date</label>
                <input
                  type="date"
                  value={
                    selectedBook?.issuedDate
                      ? new Date(selectedBook.issuedDate)
                          .toISOString()
                          .split("T")[0]
                      : ""
                  }
                  readOnly
                />
              </div>

              <div className="return-book-field">
                <label>Due Date</label>
                <input
                  type="date"
                  value={
                    selectedBook?.dueDate
                      ? new Date(selectedBook.dueDate)
                          .toISOString()
                          .split("T")[0]
                      : ""
                  }
                  readOnly
                />
              </div>

              <div className="return-book-field">
                <label>Return Date</label>
                <input
                  type="date"
                  name="returnDate"
                  value={formData.returnDate}
                  onChange={handleChange}
                  disabled={!selectedBook}
                />
              </div>

              <div className="return-book-field">
                <label>Fine</label>
                <input
                  type="number"
                  name="fine"
                  min="0"
                  value={formData.fine}
                  onChange={handleChange}
                  placeholder="Enter fine"
                  disabled={!selectedBook}
                />
              </div>

            </div>

            <div className="return-book-submit-container">
              <button
                type="submit"
                disabled={!selectedBook || submitting}
                className="return-book-submit-btn"
              >
                {submitting ? "Submitting..." : "Submit"}
              </button>
            </div>
          </form>
        </div>

        <div className="return-book-table-section">

          <div className="return-book-search">
            <input
              type="text"
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="table-responsive">
            <table className="table return-book-table">
              <thead>
                <tr>
                  <th>User Id</th>
                  <th>User Type</th>
                  <th>Book Id</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Return Date</th>
                  <th>Fine</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="9" className="text-center">
                      Loading...
                    </td>
                  </tr>
                ) : filteredBooks.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="text-center">
                      No issued books found
                    </td>
                  </tr>
                ) : (
                  filteredBooks.map((book) => (
                    <tr key={book._id}>
                      <td>{book.userId}</td>
                      <td>{book.userType}</td>
                      <td>{book.bookId}</td>
                      <td>{formatDate(book.issuedDate)}</td>
                      <td>{formatDate(book.dueDate)}</td>
                      <td>{formatDate(book.returnedAt)}</td>
                      <td>₹{book.fine || 0}</td>

                      <td>
                        <span
                          className={
                            book.status === "Returned"
                              ? "return-status returned"
                              : "return-status issued"
                          }
                        >
                          {book.status}
                        </span>
                      </td>

                      <td>
                        {book.status === "Issued" ? (
                          <button
                            type="button"
                            className="return-select-btn"
                            onClick={() => handleSelectBook(book)}
                          >
                            Select
                          </button>
                        ) : (
                          <span className="return-completed">
                            Completed
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      </div>
    </Layout>
  );
}

export default ReturnBook;
