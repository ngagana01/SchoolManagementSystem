
import React, { useEffect, useState } from "react";
import api from "./utils/api";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import "./ExamManagement.css";
import {
  showSuccess,
  showError,
} from "./utils/toast";
function ExamManagement() {
  const initialForm = {
    examName: "",
    examType: "Unit Test",
    academicYear: "2026-27",
    className: "",
    section: "",
    startDate: "",
    endDate: "",
    description: "",
  };

  const [formData, setFormData] = useState(initialForm);
  const [exams, setExams] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
 
  const currentUser = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const isAdmin = currentUser?.role?.toLowerCase() === "admin";

 const fetchExams = async () => {
  try {
    setLoading(true);

    const response = await api.get("/exams");

    setExams(response.data.data || []);
  } catch (err) {
    console.error("Error loading examinations:", err);

    showError(
      err.response?.data?.message ||
      "Unable to load examinations."
    );
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchExams();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
  };

 const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    if (editingId) {
      await api.put(`/exams/${editingId}`, formData);

      showSuccess("Examination updated successfully.");
    } else {
      await api.post("/exams", formData);

      showSuccess("Examination created successfully.");
    }

    resetForm();

    await fetchExams();

  } catch (err) {
    console.error("Error saving examination:", err);

    showError(
      err.response?.data?.message ||
      "Unable to save examination."
    );
  }
};
  const handleEdit = (exam) => {
    setFormData({
      examName: exam.examName || "",
      examType: exam.examType || "Unit Test",
      academicYear: exam.academicYear || "",
      className: exam.className || "",
      section: exam.section || "",
      startDate: exam.startDate
        ? new Date(exam.startDate).toISOString().slice(0, 10)
        : "",
      endDate: exam.endDate
        ? new Date(exam.endDate).toISOString().slice(0, 10)
        : "",
      description: exam.description || "",
    });

    setEditingId(exam._id);
    

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this examination?"
  );

  if (!confirmDelete) return;

  try {
    await api.delete(`/exams/${id}`);

    showSuccess("Examination deleted successfully.");

    await fetchExams();

    if (editingId === id) {
      resetForm();
    }

  } catch (err) {
    console.error("Error deleting examination:", err);

    showError(
      err.response?.data?.message ||
      "Unable to delete examination."
    );
  }
};

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <Layout>
      <div className="exam-management-page">
        <PageTitle title="Examination / Management" />

        

        {isAdmin && (
          <div className="exam-form-card mt-4">
            <h4>
              {editingId ? "Edit Examination" : "Create New Examination"}
            </h4>

            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label>Examination Name *</label>
                  <input
                    type="text"
                    name="examName"
                    className="form-control"
                    value={formData.examName}
                    onChange={handleChange}
                    placeholder="Example: First Term Examination"
                    required
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label>Examination Type *</label>
                  <select
                    name="examType"
                    className="form-select"
                    value={formData.examType}
                    onChange={handleChange}
                    required
                  >
                    <option>Unit Test</option>
                    <option>Midterm</option>
                    <option>Quarterly</option>
                    <option>Half Yearly</option>
                    <option>Annual</option>
                    <option>Final Exam</option>
                    <option>Other</option>
                  </select>
                </div>

                <div className="col-md-6 mb-3">
                  <label>Academic Year *</label>
                  <input
                    type="text"
                    name="academicYear"
                    className="form-control"
                    value={formData.academicYear}
                    onChange={handleChange}
                    placeholder="2026-27"
                    required
                  />
                </div>

                <div className="col-md-3 mb-3">
                  <label>Class *</label>
                  <input
                    type="text"
                    name="className"
                    className="form-control"
                    value={formData.className}
                    onChange={handleChange}
                    placeholder="Example: 5"
                    required
                  />
                </div>

                <div className="col-md-3 mb-3">
                  <label>Section *</label>
                  <input
                    type="text"
                    name="section"
                    className="form-control"
                    value={formData.section}
                    onChange={handleChange}
                    placeholder="Example: A"
                    required
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label>Start Date *</label>
                  <input
                    type="date"
                    name="startDate"
                    className="form-control"
                    value={formData.startDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label>End Date *</label>
                  <input
                    type="date"
                    name="endDate"
                    className="form-control"
                    value={formData.endDate}
                    onChange={handleChange}
                    min={formData.startDate || undefined}
                    required
                  />
                </div>

                <div className="col-12 mb-3">
                  <label>Description</label>
                  <textarea
                    name="description"
                    className="form-control"
                    rows="3"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Enter examination instructions or details"
                  />
                </div>
              </div>

              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-primary">
                  {editingId ? "Update Examination" : "Create Examination"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        <div className="exam-table-card mt-4">
          <h4>Examination List</h4>

          {loading ? (
            <p>Loading examinations...</p>
          ) : exams.length === 0 ? (
            <p>No examinations found.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-bordered table-hover">
                <thead>
                  <tr>
                    <th>Sl. No.</th>
                    <th>Exam Name</th>
                    <th>Type</th>
                    <th>Academic Year</th>
                    <th>Class</th>
                    <th>Section</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    {isAdmin && <th>Actions</th>}
                  </tr>
                </thead>

                <tbody>
                  {exams.map((exam, index) => (
                    <tr key={exam._id}>
                      <td>{index + 1}</td>
                      <td>{exam.examName}</td>
                      <td>{exam.examType}</td>
                      <td>{exam.academicYear}</td>
                      <td>{exam.className}</td>
                      <td>{exam.section}</td>
                      <td>{formatDate(exam.startDate)}</td>
                      <td>{formatDate(exam.endDate)}</td>

                      {isAdmin && (
                        <td>
                          <div className="d-flex gap-2">
                            <button
                              className="btn btn-sm btn-warning"
                              onClick={() => handleEdit(exam)}
                            >
                              Edit
                            </button>

                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => handleDelete(exam._id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default ExamManagement;
