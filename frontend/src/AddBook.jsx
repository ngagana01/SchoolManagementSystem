
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "./components/Layout";
import axios from "axios";
import "./AddBook.css";
import PageTitle from "./components/PageTitle";
import { showSuccess, showError } from "./utils/toast";

const initialForm = {
  bookId: "1",
  title: "",
  category: "",
  author: "",
  totalCopies: "45",
};

export default function AddBook() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});
  
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.bookId.trim()) {
      newErrors.bookId = "Book ID is required.";
    }

    if (!formData.title.trim()) {
      newErrors.title = "Please enter the book title.";
    }

    if (!formData.category.trim()) {
      newErrors.category = "Please enter the category.";
    }

    if (!formData.author.trim()) {
      newErrors.author = "Please enter the author name.";
    }

    if (
      formData.totalCopies === "" ||
      !Number.isInteger(Number(formData.totalCopies)) ||
      Number(formData.totalCopies) < 1
    ) {
      newErrors.totalCopies = "Enter a whole number greater than zero.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  
const [saving, setSaving] = useState(false);

const handleSubmit = async (event) => {
  event.preventDefault();
  

  if (!validateForm()) return;

  try {
    setSaving(true);

    const response = await axios.post(
      "http://localhost:5000/api/books",
      {
        bookId: formData.bookId.trim(),
        title: formData.title.trim(),
        category: formData.category.trim(),
        author: formData.author.trim(),
        totalCopies: Number(formData.totalCopies),
      }
    );

    
    navigate("/view-all-books", {
      state: {
        successMessage:
          response.data.message || "Book added successfully.",
      },
    });
  } catch (error) {
    console.error("Add book error:", error);

    showError(
      error.response?.data?.message ||
        "Unable to save the book. Check whether the backend is running."
    );
  } finally {
    setSaving(false);
  }
};


  return (
    <Layout>
      <div className="add-book-page">
        <PageTitle
  section="Library"
  title="Add Book"
/>
        <div className="add-book-content">
          <section className="add-book-card">
            <div className="add-book-card-header">
              Add Book
            </div>

            <form className="add-book-form" onSubmit={handleSubmit}>
              <div className="add-book-field full-width">
                <label htmlFor="bookId">Book Id</label>
                <input
                  id="bookId"
                  name="bookId"
                  type="text"
                  value={formData.bookId}
                  onChange={handleChange}
                  placeholder="Enter book ID"
                />
                {errors.bookId && (
                  <small className="add-book-error">
                    {errors.bookId}
                  </small>
                )}
              </div>

              <div className="add-book-form-grid">
                <div className="add-book-field">
                  <label htmlFor="title">Title</label>
                  <input
                    id="title"
                    name="title"
                    type="text"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Enter book title"
                  />
                  {errors.title && (
                    <small className="add-book-error">
                      {errors.title}
                    </small>
                  )}
                </div>

                <div className="add-book-field">
                  <label htmlFor="category">Category</label>
                  <input
                    id="category"
                    name="category"
                    type="text"
                    value={formData.category}
                    onChange={handleChange}
                    placeholder="Enter category"
                  />
                  {errors.category && (
                    <small className="add-book-error">
                      {errors.category}
                    </small>
                  )}
                </div>

                <div className="add-book-field">
                  <label htmlFor="author">Author</label>
                  <input
                    id="author"
                    name="author"
                    type="text"
                    value={formData.author}
                    onChange={handleChange}
                    placeholder="Enter author name"
                  />
                  {errors.author && (
                    <small className="add-book-error">
                      {errors.author}
                    </small>
                  )}
                </div>

                <div className="add-book-field">
                  <label htmlFor="totalCopies">Total Copies</label>
                  <input
                    id="totalCopies"
                    name="totalCopies"
                    type="number"
                    min="1"
                    step="1"
                    value={formData.totalCopies}
                    onChange={handleChange}
                    placeholder="Enter total copies"
                  />
                  {errors.totalCopies && (
                    <small className="add-book-error">
                      {errors.totalCopies}
                    </small>
                  )}
                </div>
              </div>

              {/* {message && (
                <div className="add-book-info-message" role="status">
                  {message}
                </div>
              )} */}

              <div className="add-book-actions">
                <button
  type="submit"
  className="add-book-submit-btn"
  disabled={saving}
>
  {saving ? "Saving..." : "Add"}
</button>
              </div>

              <button
                type="button"
                className="add-book-back-btn"
                onClick={() => navigate("/view-all-books")}
              >
                Back to View All Books
              </button>
            </form>
          </section>
        </div>
      </div>
    </Layout>
  );
}
