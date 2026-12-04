
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import Layout from "./components/Layout";
import "./ViewAllBooks.css";
import PageTitle from "./components/PageTitle";

import {
  showSuccess,
  showError,
} from "./utils/toast";

const API_URL = "http://localhost:5000/api/books";

export default function ViewAllBooks() {
  const navigate = useNavigate();
  const location = useLocation();

  // Prevent duplicate effects in React StrictMode
  const initialFetchStarted = useRef(false);
  const successToastShown = useRef(false);

  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  // Fetch books from MongoDB
  const fetchBooks = async () => {
    try {
      setLoading(true);

      const response = await axios.get(API_URL);

      setBooks(
        Array.isArray(response.data.data)
          ? response.data.data
          : []
      );
    } catch (err) {
      console.error("Fetch books error:", err);

      showError(
        err.response?.data?.message ||
          "Unable to load books. Please check that your backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  // Initial book loading - prevent duplicate StrictMode request
  useEffect(() => {
    if (initialFetchStarted.current) return;

    initialFetchStarted.current = true;
    fetchBooks();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Show success notification only once after adding a book
  useEffect(() => {
    const successMessage = location.state?.successMessage;

    if (!successMessage || successToastShown.current) {
      return;
    }

    successToastShown.current = true;

    // Clear navigation state before displaying the notification
    navigate(location.pathname, {
      replace: true,
      state: null,
    });

    showSuccess(successMessage);

  }, [location.state, location.pathname, navigate]);

  // Search by Book ID, title, author, or copy count
  const filteredBooks = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return books;

    return books.filter((book) =>
      [
        book.bookId,
        book.title,
        book.author,
        book.category,
        book.availableCopies,
        book.totalCopies,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      )
    );
  }, [books, search]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredBooks.length / rowsPerPage)
  );

  const safePage = Math.min(currentPage, totalPages);

  const displayedBooks = filteredBooks.slice(
    (safePage - 1) * rowsPerPage,
    safePage * rowsPerPage
  );

  // Search handler
  const handleSearch = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  // Delete a book from MongoDB
  const handleDelete = async (book) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${book.title}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(book._id);

      const response = await axios.delete(
        `${API_URL}/${book._id}`
      );

      setBooks((previousBooks) =>
        previousBooks.filter(
          (item) => item._id !== book._id
        )
      );

      showSuccess(
        response.data.message ||
          "Book deleted successfully."
      );
    } catch (err) {
      console.error("Delete book error:", err);

      showError(
        err.response?.data?.message ||
          "Unable to delete the book. Please try again."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Open the edit page
  const handleEdit = (book) => {
    navigate(`/edit-book/${book._id}`, {
      state: { book },
    });
  };

  // Open the Add Book page
  const handleAddBook = () => {
    navigate("/add-book");
  };

  return (
    <Layout>
      <div className="library-books-page">

        <PageTitle
          section="Library"
          title="View All Books"
        />

        {/* Add Book and View Issued Books buttons */}
        <div className="library-add-button-row">

          <button
            type="button"
            className="library-view-issued-btn"
            onClick={() => navigate("/view-issued-books")}
          >
            View Issued Books
          </button>

          <button
            type="button"
            className="library-add-book-btn"
            onClick={handleAddBook}
          >
            Add Book
          </button>

        </div>

        {/* Books card */}
        <section className="library-books-card">

          <h2 className="library-total-books-title">
            Total Books
          </h2>

          {/* Search */}
          <div className="library-search-wrapper">
            <input
              type="search"
              className="library-search-input"
              placeholder="Search"
              value={search}
              onChange={(event) =>
                handleSearch(event.target.value)
              }
              aria-label="Search books"
            />
          </div>

          {/* Refresh Books */}
          {!loading && (
            <button
              type="button"
              onClick={fetchBooks}
              className="library-retry-btn"
            >
              Refresh Books
            </button>
          )}

          {/* Books table */}
          <div className="library-table-responsive">
            <table className="library-books-table">

              <thead>
                <tr>
                  <th>Book ID</th>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Available Copies</th>
                  <th>Total Copies</th>
                  <th className="library-action-column">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="library-no-books">
                      Loading books...
                    </td>
                  </tr>
                ) : displayedBooks.length > 0 ? (
                  displayedBooks.map((book) => (
                    <tr key={book._id}>
                      <td>{book.bookId}</td>
                      <td>{book.title}</td>
                      <td>{book.author}</td>
                      <td>{book.availableCopies}</td>
                      <td>{book.totalCopies}</td>

                      <td className="library-action-buttons">
                        <button
                          type="button"
                          className="library-edit-btn"
                          onClick={() => handleEdit(book)}
                        >
                          EDIT
                        </button>

                        <button
                          type="button"
                          className="library-delete-btn"
                          disabled={deletingId === book._id}
                          onClick={() => handleDelete(book)}
                        >
                          {deletingId === book._id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="library-no-books">
                      {search.trim()
                        ? "No matching books found."
                        : "No books found. Click Add Book to add one."}
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>

          {/* Pagination */}
          <div className="library-pagination">

            <div className="library-rows-control">
              <label htmlFor="libraryRows">
                Rows per page:
              </label>

              <select
                id="libraryRows"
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

            <span className="library-pagination-count">
              {filteredBooks.length === 0
                ? "0–0 of 0"
                : `${(safePage - 1) * rowsPerPage + 1}–${Math.min(
                    safePage * rowsPerPage,
                    filteredBooks.length
                  )} of ${filteredBooks.length}`}
            </span>

            <button
              type="button"
              className="library-page-arrow"
              disabled={safePage <= 1 || loading}
              onClick={() =>
                setCurrentPage((page) => page - 1)
              }
              aria-label="Previous page"
            >
              <i className="bi bi-chevron-left"></i>
            </button>

            <button
              type="button"
              className="library-page-arrow"
              disabled={safePage >= totalPages || loading}
              onClick={() =>
                setCurrentPage((page) => page + 1)
              }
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
