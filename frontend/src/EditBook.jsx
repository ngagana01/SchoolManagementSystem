
import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import { showSuccess, showError } from "./utils/toast";
import "./EditBook.css";

function EditBook() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    bookId: "",
    title: "",
    category: "",
    author: "",
    totalCopies: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadBook = async () => {
      try {
        // Use the book passed from ViewAllBooks first.
        if (location.state?.book) {
          const book = location.state.book;
          setFormData({
            bookId: book.bookId || "",
            title: book.title || "",
            category: book.category || "",
            author: book.author || "",
            totalCopies: book.totalCopies ?? "",
          });
          setLoading(false);
          return;
        }

        // Fetch the book when the page is opened directly or refreshed.
        const response = await api.get(`/books/${id}`);
        const book = response.data.data || response.data;

        setFormData({
          bookId: book.bookId || "",
          title: book.title || "",
          category: book.category || "",
          author: book.author || "",
          totalCopies: book.totalCopies ?? "",
        });
      } catch (error) {
        console.error("Error loading book:", error);
        showError(
          error.response?.data?.message || "Unable to load book details."
        );
      } finally {
        setLoading(false);
      }
    };

    loadBook();
  }, [id, location.state]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.bookId.trim() ||
      !formData.title.trim() ||
      !formData.category.trim() ||
      !formData.author.trim() ||
      formData.totalCopies === ""
    ) {
      showError("Please fill in all fields.");
      return;
    }

    if (
      !Number.isInteger(Number(formData.totalCopies)) ||
      Number(formData.totalCopies) < 0
    ) {
      showError("Total copies must be a valid non-negative number.");
      return;
    }

    try {
      setSaving(true);

      await api.put(`/books/${id}`, {
        ...formData,
        totalCopies: Number(formData.totalCopies),
      });

      showSuccess("Book updated successfully!");
      navigate("/view-all-books");
    } catch (error) {
      console.error("Error updating book:", error);
      showError(
        error.response?.data?.message || "Unable to update book."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="edit-book-page">
          <PageTitle section="Library" title="Edit Book" />
          <p>Loading book details...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="edit-book-page">
        <PageTitle section="Library" title="Edit Book" />

        <form className="edit-book-form" onSubmit={handleSubmit}>
          <div className="edit-book-grid">
            <div className="edit-book-field">
              <label>Book ID</label>
              <input
                type="text"
                name="bookId"
                value={formData.bookId}
                onChange={handleChange}
                required
              />
            </div>

            <div className="edit-book-field">
              <label>Book Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="edit-book-field">
              <label>Category</label>
              <input
                type="text"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              />
            </div>

            <div className="edit-book-field">
              <label>Author</label>
              <input
                type="text"
                name="author"
                value={formData.author}
                onChange={handleChange}
                required
              />
            </div>

            <div className="edit-book-field">
              <label>Total Copies</label>
              <input
                type="number"
                name="totalCopies"
                min="0"
                step="1"
                value={formData.totalCopies}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="edit-book-actions">
            <button
              type="button"
              className="edit-book-cancel"
              onClick={() => navigate("/view-all-books")}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="edit-book-save"
              disabled={saving}
            >
              {saving ? "Updating..." : "Update Book"}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}

export default EditBook;
