
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Layout from "./components/Layout";
import "./ViewIssuedBooks.css";
import PageTitle from "./components/PageTitle";
import { showError } from "./utils/toast";

const API_URL = "http://localhost:5000/api/books/issued-books";

export default function ViewIssuedBooks() {
  const navigate = useNavigate();

  const [issuedBooks, setIssuedBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(true);

  // FETCH ISSUED BOOKS
  const fetchIssuedBooks = async () => {
    try {
      setLoading(true);

      const response = await axios.get(API_URL);
      setIssuedBooks(response.data.data || []);
    } catch (err) {
      console.error("Fetch issued books error:", err);

      showError(
        err.response?.data?.message ||
          "Unable to load issued books. Check your backend API."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssuedBooks();
  }, []);

  // SEARCH FILTER
  const filteredBooks = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return issuedBooks;

    return issuedBooks.filter((item) =>
      [
        item.userId,
        item.userType,
        item.bookId,
        item.issuedDate,
        item.dueDate,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      )
    );
  }, [issuedBooks, search]);

  // PAGINATION
  const totalPages = Math.max(
    1,
    Math.ceil(filteredBooks.length / rowsPerPage)
  );

  const safePage = Math.min(currentPage, totalPages);

  const displayedBooks = filteredBooks.slice(
    (safePage - 1) * rowsPerPage,
    safePage * rowsPerPage
  );

  // DATE FORMAT
  const formatDate = (value) => {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString("en-GB");
  };

  return (
    <Layout>
      <div className="issued-books-page">
        <PageTitle
          section="Library"
          title="View Issued Books"
        />

        {/* ADD AND RETURN BUTTONS */}
        <div className="issued-books-actions">
          <button
            type="button"
            className="issued-books-action-btn"
            onClick={() => navigate("/add-issued-book")}
          >
            <i className="bi bi-journal-plus"></i>
            Add Book
          </button>

          <button
            type="button"
            className="issued-books-action-btn"
            onClick={() => navigate("/return-book")}
          >
            <i className="bi bi-arrow-return-left"></i>
            Return Book
          </button>
        </div>

        <section className="issued-books-card">
          <h2 className="issued-books-title">Issued Books</h2>

          <div className="issued-books-search">
  <input
    type="search"
    placeholder="Search"
    aria-label="Search issued books"
    value={search}
    onChange={(event) => {
      setSearch(event.target.value);
      setCurrentPage(1);
    }}
  />
</div>

<div className="issued-books-refresh-row">
  <button
    type="button"
    className="issued-books-refresh-btn"
    onClick={fetchIssuedBooks}
    disabled={loading}
  >
    <i className="bi bi-arrow-clockwise"></i>
    {loading ? "Refreshing..." : "Refresh"}
  </button>
</div>

          <div className="issued-books-table-wrapper">
            <table className="issued-books-table">
              <thead>
                <tr>
                  <th>User Id</th>
                  <th>User Type</th>
                  <th>Book ID</th>
                  <th>Issued Date</th>
                  <th>Due Date</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="issued-books-empty">
                      Loading issued books...
                    </td>
                  </tr>
                ) : displayedBooks.length > 0 ? (
                  displayedBooks.map((item) => (
                    <tr key={item._id}>
                      <td>{item.userId}</td>
                      <td>{item.userType}</td>
                      <td>{item.bookId}</td>
                      <td>{formatDate(item.issuedDate)}</td>
                      <td>{formatDate(item.dueDate)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="issued-books-empty">
                      {search
                        ? "No matching issued books found."
                        : "No issued books found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="issued-books-pagination">
            <div className="issued-books-rows">
              <label htmlFor="issuedBooksRows">
                Rows per page:
              </label>

              <select
                id="issuedBooksRows"
                value={rowsPerPage}
                onChange={(event) => {
                  setRowsPerPage(Number(event.target.value));
                  setCurrentPage(1);
                }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={15}>15</option>
              </select>
            </div>

            <span className="issued-books-count">
              {filteredBooks.length === 0
                ? "0–0 of 0"
                : `${(safePage - 1) * rowsPerPage + 1}–${Math.min(
                    safePage * rowsPerPage,
                    filteredBooks.length
                  )} of ${filteredBooks.length}`}
            </span>

            <button
              type="button"
              className="issued-books-page-arrow"
              disabled={safePage <= 1 || loading}
              onClick={() => setCurrentPage((page) => page - 1)}
              aria-label="Previous page"
            >
              <i className="bi bi-chevron-left"></i>
            </button>

            <button
              type="button"
              className="issued-books-page-arrow"
              disabled={safePage >= totalPages || loading}
              onClick={() => setCurrentPage((page) => page + 1)}
              aria-label="Next page"
            >
              <i className="bi bi-chevron-right"></i>
            </button>
          </div>
        </section>
      </div>
    </Layout>
  );
}
