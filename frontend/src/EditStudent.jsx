


import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import { showSuccess, showError, showWarning } from "./utils/toast";

function EditStudent() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Get logged-in user
  let loggedInUser = {};

  try {
    loggedInUser = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    loggedInUser = {};
  }

  const userRole = String(loggedInUser.role || "").toLowerCase();

  const canEditStudent = ["admin", "teacher"].includes(userRole);
  const isAdmin = userRole === "admin";

  const [formData, setFormData] = useState({
    studentId: "",
    firstName: "",
    middleName: "",
    lastName: "",
    dob: "",
    gender: "",
    nationality: "",
    blood: "",
    religion: "",
    category: "",
    studentPhoto: "",

    state: "",
    city: "",
    email: "",
    fatherName: "",
    motherName: "",
    parentsContact: "",
    phone: "",
    address: "",

    admissionDate: "",
    rollNumber: "",
    academicYear: "",
    previousSchool: "",
    currentClass: "",
    section: "",
    transferCertificate: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load individual student details
  useEffect(() => {
    const fetchStudent = async () => {
      if (!canEditStudent) {
        //setError("You do not have permission to edit students.");
        setLoading(false);
        return;
      }

      try {
        const response = await api.get(`/students/${id}`);

        const student = response.data.data;

        if (!student) {
          setError("Student details not found.");
          return;
        }

        setFormData((previousData) => ({
          ...previousData,
          ...student,
          dob: student.dob
            ? String(student.dob).substring(0, 10)
            : "",
          admissionDate: student.admissionDate
            ? String(student.admissionDate).substring(0, 10)
            : "",
        }));
      } catch (err) {
        console.error("Error fetching student:", err);
        const errorMessage =
    err.response?.data?.message ||
    "Unable to load student details.";
          setError(errorMessage);
  showError(errorMessage);

      } finally {
        setLoading(false);
      }
    };

    fetchStudent();
  }, [id, canEditStudent]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  // Update student
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!canEditStudent) {
      showWarning("You do not have permission to edit students.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const updateData = { ...formData };

      // Teachers cannot change class or section
      if (!isAdmin) {
        delete updateData.currentClass;
        delete updateData.section;
      }

      await api.put(`/students/${id}`, updateData);

      showSuccess("Student updated successfully!");

      navigate("/StudentList");
    } catch (err) {
      console.error("Error updating student:", err);

      showError(
        err.response?.data?.message ||
          "Unable to update student."
      );
    } finally {
      setSaving(false);
    }
  };

  // Permission check
  if (!canEditStudent) {
    return (
      <Layout>
        <div className="container mt-4">
          <PageTitle
            section="Student"
            title="Edit Student"
          />

          <div className="alert alert-danger mt-4">
            You do not have permission to edit student details.
          </div>

          <button
            className="btn btn-secondary"
            onClick={() => navigate("/StudentList")}
          >
            Back to Student List
          </button>
        </div>
      </Layout>
    );
  }

  if (loading) {
    return (
      <Layout>
        <div className="container mt-4">
          <PageTitle
            section="Student"
            title="Edit Student"
          />

          <p className="mt-4">Loading student details...</p>
        </div>
      </Layout>
    );
  }

  if (error && !formData.studentId) {
    return (
      <Layout>
        <div className="container mt-4">
          <PageTitle
            section="Student"
            title="Edit Student"
          />

          <div className="mt-4">
  Unable to load student details. Please try again.
</div>

          <button
            className="btn btn-secondary"
            onClick={() => navigate("/StudentList")}
          >
            Back to Student List
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mt-4">

        <PageTitle
          section="Student"
          title="Edit Student"
        />

        

        <form onSubmit={handleSubmit} className="mt-4">

          <div className="row">

            {/* Student ID */}
            <div className="col-md-4 mb-3">
              <label className="form-label">Student ID</label>
              <input
                type="text"
                name="studentId"
                className="form-control"
                value={formData.studentId || ""}
                onChange={handleChange}
                required
              />
            </div>

            {/* First Name */}
            <div className="col-md-4 mb-3">
              <label className="form-label">First Name</label>
              <input
                type="text"
                name="firstName"
                className="form-control"
                value={formData.firstName || ""}
                onChange={handleChange}
                required
              />
            </div>

            {/* Middle Name */}
            <div className="col-md-4 mb-3">
              <label className="form-label">Middle Name</label>
              <input
                type="text"
                name="middleName"
                className="form-control"
                value={formData.middleName || ""}
                onChange={handleChange}
              />
            </div>

            {/* Last Name */}
            <div className="col-md-4 mb-3">
              <label className="form-label">Last Name</label>
              <input
                type="text"
                name="lastName"
                className="form-control"
                value={formData.lastName || ""}
                onChange={handleChange}
                required
              />
            </div>

            {/* Email */}
            <div className="col-md-4 mb-3">
              <label className="form-label">Email</label>
              <input
                type="email"
                name="email"
                className="form-control"
                value={formData.email || ""}
                onChange={handleChange}
              />
            </div>

            {/* Phone */}
            <div className="col-md-4 mb-3">
              <label className="form-label">Phone</label>
              <input
                type="text"
                name="phone"
                className="form-control"
                value={formData.phone || ""}
                onChange={handleChange}
              />
            </div>

            {/* Date of Birth */}
            <div className="col-md-4 mb-3">
              <label className="form-label">Date of Birth</label>
              <input
                type="date"
                name="dob"
                className="form-control"
                value={formData.dob || ""}
                onChange={handleChange}
              />
            </div>

            {/* Gender */}
            <div className="col-md-4 mb-3">
              <label className="form-label">Gender</label>
              <select
                name="gender"
                className="form-control"
                value={formData.gender || ""}
                onChange={handleChange}
              >
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            {/* Nationality */}
            <div className="col-md-4 mb-3">
              <label className="form-label">Nationality</label>
              <input
                type="text"
                name="nationality"
                className="form-control"
                value={formData.nationality || ""}
                onChange={handleChange}
              />
            </div>

            {/* Current Class */}
            <div className="col-md-4 mb-3">
              <label className="form-label">Current Class</label>
              <input
                type="text"
                name="currentClass"
                className="form-control"
                value={formData.currentClass || ""}
                onChange={handleChange}
                disabled={!isAdmin}
              />

              {!isAdmin && (
                <small className="text-muted">
                  Only Admin can change the student's class.
                </small>
              )}
            </div>

            {/* Section */}
            <div className="col-md-4 mb-3">
              <label className="form-label">Section</label>
              <input
                type="text"
                name="section"
                className="form-control"
                value={formData.section || ""}
                onChange={handleChange}
                disabled={!isAdmin}
              />

              {!isAdmin && (
                <small className="text-muted">
                  Only Admin can change the student's section.
                </small>
              )}
            </div>

            {/* Address */}
            <div className="col-md-12 mb-3">
              <label className="form-label">Address</label>
              <textarea
                name="address"
                className="form-control"
                rows="3"
                value={formData.address || ""}
                onChange={handleChange}
              />
            </div>

          </div>

          {/* Buttons */}
          <div className="d-flex gap-2 mb-4">

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? "Updating..." : "Update Student"}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate("/StudentList")}
              disabled={saving}
            >
              Cancel
            </button>

          </div>

        </form>
      </div>
    </Layout>
  );
}

export default EditStudent;
