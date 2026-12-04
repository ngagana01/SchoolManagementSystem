
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ViewClassSubjects.css";
import Layout from "./components/Layout";
import api from "./utils/api";
import PageTitle from "./components/PageTitle";
import {
  showSuccess,
  showError,
} from "./utils/toast";

function ViewClassSubjects() {
  const navigate = useNavigate();

  // Get logged-in user's role
  const storedUser = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const userRole = String(storedUser?.role || "").toLowerCase();

  // Only Admin can manage subjects
  const isAdmin = userRole === "admin";

  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch subjects
  const fetchSubjects = async () => {
    try {
      setLoading(true);

      const res = await api.get("/subjects");

      setClasses(res.data.data || []);
    } catch (error) {
      console.error("Fetch subjects error:", error);

      showError(
        error.response?.data?.message ||
          "Unable to load class subjects."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  // Delete subject
  const handleDelete = async (id) => {
    if (!isAdmin) return;

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this subject?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/subjects/${id}`);

      showSuccess("Subject deleted successfully.");

      fetchSubjects();
    } catch (error) {
      console.error("Delete subject error:", error);

      showError(
        error.response?.data?.message ||
          "Failed to delete subject."
      );
    }
  };

  return (
    <Layout>
      <div className="view-class-page">
        <div className="page-content">

          <PageTitle
            section="Subject"
            title="View Class Subjects"
          />

          {/* ADD NEW BUTTON - ADMIN ONLY */}
          {isAdmin && (
            <div className="add-new-container">
              <button
                className="add-new-btn"
                onClick={() => navigate("/AddAssignSubject")}
              >
                <i className="bi bi-plus-square"></i>
                Add New
              </button>
            </div>
          )}

          {/* REFRESH BUTTON */}
          <div className="add-new-container">
            <button
              type="button"
              className="add-new-btn"
              onClick={fetchSubjects}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise"></i>
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {/* CLASS CONTAINER */}
          <div className="class-container">
            <div className="class-grid">

              {loading && classes.length === 0 ? (
                <p>Loading class subjects...</p>
              ) : classes.length === 0 ? (
                <p>No class subjects found.</p>
              ) : (
                classes.map((item) => (
                  <div
                    className="class-card"
                    key={item._id}
                  >

                    {/* CARD TOP */}
                    <div className="card-top">
                      <div className="class-label">
                        Class
                      </div>

                      <div className="section-label">
                        Section
                      </div>
                    </div>

                    {/* CLASS VALUES */}
                    <div className="card-values">
                      <div className="class-value">
                        {item.className}
                      </div>

                      <div className="section-value">
                        {item.section}
                      </div>
                    </div>

                    {/* SUMMARY */}
                    <div className="summary-row">
                      <div>
                        <span>Total Subjects :</span>

                        <strong>
                          {item.subjects?.length || 0}
                        </strong>
                      </div>

                      <div>
                        <span>Total Exam Marks :</span>

                        <strong>
                          {(item.subjects || []).reduce(
                            (total, sub) =>
                              total + Number(sub.marks || 0),
                            0
                          )}
                        </strong>
                      </div>
                    </div>

                    {/* SUBJECT LIST */}
                    <div className="subjects-list">
                      {(item.subjects || []).map(
                        (subject, index) => (
                          <div
                            className="subject-row"
                            key={subject._id || index}
                          >
                            <span>
                              {subject.subjectName}
                            </span>

                            <span>
                              {subject.marks}
                            </span>
                          </div>
                        )
                      )}
                    </div>

                    {/* ACTION BUTTONS - ADMIN ONLY */}
                    {isAdmin && (
                      <div className="card-actions">
                        <button
                          className="edit-btn"
                          onClick={() =>
                            navigate(
                              `/EditAssignedSubject/${item._id}`
                            )
                          }
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() =>
                            handleDelete(item._id)
                          }
                        >
                          Delete
                        </button>
                      </div>
                    )}

                  </div>
                ))
              )}

            </div>
          </div>

        </div>
      </div>
    </Layout>
  );
}

export default ViewClassSubjects;
