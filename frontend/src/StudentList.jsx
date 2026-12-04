
import React, { useEffect, useState } from "react";
import Layout from "./components/Layout";
import "./StudentList.css";
import api from "./utils/api";
import { useNavigate } from "react-router-dom";
import PageTitle from "./components/PageTitle";
import {
  showSuccess,
  showError,
  showWarning,
} from "./utils/toast";

function StudentList() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Login account states
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [creatingLogin, setCreatingLogin] = useState(false);
  

  const rowsPerPage = 10;

  // Get logged-in user
  let loggedInUser = {};

  try {
    loggedInUser = JSON.parse(localStorage.getItem("user")) || {};
  } catch (error) {
    loggedInUser = {};
  }

  //const isAdmin = loggedInUser.role === "admin";
  const userRole = String(loggedInUser.role || "")
  .trim()
  .toLowerCase();

const isAdmin = userRole === "admin";
const canEditStudent = isAdmin || userRole === "teacher";
const canViewStudent = [
  "admin",
  "principal",
  "teacher",
  "accountant",
].includes(userRole);

  // Fetch students
  const fetchStudents = async () => {
  try {
    const res = await api.get("/students");

    const studentData = Array.isArray(res.data.data)
      ? res.data.data
      : Array.isArray(res.data)
      ? res.data
      : [];

    setStudents(studentData);
  } catch (err) {
    console.error("Error fetching students:", err);

    showError(
      err.response?.data?.message ||
        "Unable to load students."
    );
  }
};

  useEffect(() => {
    fetchStudents();
  }, []);

  // Search
  const filteredStudents = students.filter((student) =>
    Object.values(student).some((value) =>
      String(value ?? "").toLowerCase().includes(search.toLowerCase())
    )
  );

  const totalPages =
    Math.ceil(filteredStudents.length / rowsPerPage) || 1;

  const currentPage = Math.min(page, totalPages);

  const startIndex = (currentPage - 1) * rowsPerPage;

  const currentStudents = filteredStudents.slice(
    startIndex,
    startIndex + rowsPerPage
  );

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  // Open Create Login form
  const openLoginForm = (student) => {
  setSelectedStudent(student);
  setLoginEmail(student.email || "");
  setLoginPassword("");
};

  // Create student login account
 const handleCreateLogin = async (e) => {
  e.preventDefault();

  if (!selectedStudent) return;

  if (!loginEmail.trim()) {
    showWarning("Please enter the login email.");
    return;
  }

  setCreatingLogin(true);

  try {
    const res = await api.post(
      `/auth/students/${selectedStudent._id}/account`,
      {
        email: loginEmail.trim(),
        password: loginPassword,
      }
    );

    showSuccess(
      res.data.message ||
        "Student login account created successfully!"
    );

    setSelectedStudent(null);
    setLoginPassword("");

    await fetchStudents();
  } catch (err) {
    console.error(
      "Create student login error:",
      err.response?.data || err
    );

    showError(
      err.response?.data?.message ||
        "Unable to create student login account."
    );
  } finally {
    setCreatingLogin(false);
  }
};

  // Delete student
  const handleDelete = async (id) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this student?"
  );

  if (!confirmDelete) return;

  try {
    await api.delete(`/students/${id}`);

    setStudents((prev) =>
      prev.filter((student) => student._id !== id)
    );

    showSuccess("Student deleted successfully.");
  } catch (err) {
    console.error(
      "Delete student error:",
      err.response?.data || err
    );

    showError(
      err.response?.data?.message ||
        "Unable to delete student."
    );
  }
};

  return (
    <Layout>
      <div className="dashboard-container">
        <main className="main-content">

          <PageTitle
            section="Student"
            title="All Student List"
          />

          <section className="student-list-card">

            <div className="table-search">
              <input
                type="text"
                className="form-control"
                placeholder="Search"
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>

            <div className="table-responsive">
              <table className="table student-table">

                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Student ID</th>
                    <th>Class</th>
                    <th>Section</th>
                    <th>DOB</th>
                    <th>Phone Number</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {currentStudents.map((student) => (
                    <tr key={student._id}>

                      <td>{student.firstName}</td>
                      <td>{student.email}</td>
                      <td>{student.studentId}</td>
                      <td>{student.currentClass}</td>
                      <td>{student.section}</td>
                      <td>
                        {student.dob
                          ? String(student.dob).slice(0, 10)
                          : ""}
                      </td>
                      <td>{student.phone}</td>

                      <td>
                        <div className="action-buttons">

  {/* EDIT - Admin and Teacher */}
  {canEditStudent && (
    <button
      className="btn btn-edit"
      onClick={() =>
        navigate(`/edit-student/${student._id}`)
      }
    >
      EDIT
    </button>
  )}

  {/* VIEW - Admin, Principal, Teacher, Accountant */}
  {canViewStudent && (
    <button
      className="btn btn-view"
      onClick={() =>
        navigate(`/ViewStudent/${student._id}`)
      }
    >
      View
    </button>
  )}

  {/* DELETE - Admin only */}
  {isAdmin && (
    <button
      className="btn btn-delete"
      onClick={() =>
        handleDelete(student._id)
      }
    >
      Delete
    </button>
  )}

  {/* CREATE LOGIN - Admin only */}
  {isAdmin && (
    student.user ? (
      <button
        className="btn btn-success btn-sm"
        disabled
      >
        Login Created
      </button>
    ) : (
      <button
        className="btn btn-primary btn-sm"
        onClick={() => openLoginForm(student)}
      >
        Create Login
      </button>
    )
  )}

</div>
                      </td>
                    </tr>
                  ))}

                  {currentStudents.length === 0 && (
                    <tr>
                      <td colSpan="8" className="text-center py-4">
                        No students found
                      </td>
                    </tr>
                  )}
                </tbody>

              </table>
            </div>

            {/* Pagination */}
            <div className="pagination-area">

              <span>
                Rows per page:
                <select
                  className="form-select form-select-sm d-inline-block ms-2"
                  style={{ width: "65px" }}
                  value={rowsPerPage}
                  disabled
                >
                  <option>10</option>
                </select>
              </span>

              <span>
                {filteredStudents.length === 0
                  ? "0 - 0 of 0"
                  : `${startIndex + 1} - ${Math.min(
                      startIndex + rowsPerPage,
                      filteredStudents.length
                    )} of ${filteredStudents.length}`}
              </span>

              <button
                className="page-arrow"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
              >
                <i className="bi bi-chevron-left"></i>
              </button>

              <button
                className="page-arrow"
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
              >
                <i className="bi bi-chevron-right"></i>
              </button>

            </div>
          </section>

          {/* Create Student Login Modal */}
          {selectedStudent && (
            <div className="modal-backdrop-custom">
              <div className="student-modal">

                <div className="modal-header">
                  <h5>Create Student Login Account</h5>

                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setSelectedStudent(null)}
                  ></button>
                </div>

                <form onSubmit={handleCreateLogin}>

                  <div className="modal-body">

                    <p>
                      <strong>Student:</strong>{" "}
                      {selectedStudent.firstName}
                    </p>

                    <div className="mb-3">
                      <label className="form-label">
                        Login Email
                      </label>

                      <input
                        type="email"
                        className="form-control"
                        value={loginEmail}
                        onChange={(e) =>
                          setLoginEmail(e.target.value)
                        }
                        required
                      />
                    </div>

                    <div className="mb-2">
                      <label className="form-label">
                        Password
                      </label>

                      <input
                        type="password"
                        className="form-control"
                        placeholder="Enter a strong password"
                        value={loginPassword}
                        onChange={(e) =>
                          setLoginPassword(e.target.value)
                        }
                      />

                      <small className="text-muted">
                        For a new account, enter a password.
                        If this email already has an unlinked student
                        account, its existing password will be retained.
                      </small>
                    </div>

                   
                  </div>

                  
                <div className="student-login-modal-actions">
  <button
    type="button"
    className="student-login-cancel-btn"
    onClick={() => setSelectedStudent(null)}
    disabled={creatingLogin}
  >
    Cancel
  </button>

  <button
    type="submit"
    className="student-login-create-btn"
    disabled={creatingLogin}
  >
    {creatingLogin ? "Creating..." : "Create Account"}
  </button>
</div>
                </form>

              </div>
            </div>
          )}

        </main>
      </div>
    </Layout>
  );
}

export default StudentList;
