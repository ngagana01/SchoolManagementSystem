
import React, { useEffect, useMemo, useState } from "react";
import api from "./utils/api";
import { useSearchParams, useNavigate } from "react-router-dom";
import Layout from "./components/Layout";
import "./MarkStudentAttendance.css";
import PageTitle from "./components/PageTitle";
import {
  showSuccess,
  showError,
  showWarning,
} from "./utils/toast";

const STUDENT_API = "http://localhost:5000/api/students";

const ATTENDANCE_API =
  "http://localhost:5000/api/student-attendance";

function MarkStudentAttendance() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const className = searchParams.get("className") || "";
  const section = searchParams.get("section") || "";
  const date = searchParams.get("date") || "";

  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [statuses, setStatuses] = useState({});

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [loading, setLoading] = useState(true);
  const [savingStudent, setSavingStudent] = useState("");

  
  // Load students and attendance for selected class, section and date
  useEffect(() => {
    if (!className || !section || !date) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    const fetchData = async () => {
      setLoading(true);
      

      try {
        const [studentResponse, attendanceResponse] =
          await Promise.all([
            api.get(STUDENT_API),
            api.get(`${ATTENDANCE_API}/by-date`, {
              params: {
                date,
                className,
                section,
              },
            }),
          ]);

        if (cancelled) return;

        if (!studentResponse.data?.success) {
          throw new Error("Unable to load students.");
        }

        const allStudents = studentResponse.data.data || [];

        const filtered = allStudents.filter(
          (student) =>
            String(student.currentClass) === String(className) &&
            String(student.section) === String(section)
        );

        setStudents(filtered);

        const records = attendanceResponse.data?.success
          ? attendanceResponse.data.data || []
          : [];

        setAttendance(records);

        const savedStatuses = {};

        records.forEach((record) => {
          const id =
            record.student?._id ||
            record.studentId?._id ||
            record.studentId;

          if (id) {
            savedStatuses[String(id)] = record.status;
          }
        });

        setStatuses(savedStatuses);
      } catch (err) {
        if (!cancelled) {
          console.error("Fetch student attendance error:", err);

          showError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load student attendance."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [className, section, date]);

  // Search students
  const filteredStudents = useMemo(() => {
    const value = search.toLowerCase().trim();

    return students.filter((student) => {
      const name = [
        student.firstName,
        student.middleName,
        student.lastName,
      ]
        .filter(Boolean)
        .join(" ");

      return (
        name.toLowerCase().includes(value) ||
        String(student.rollNumber || "")
          .toLowerCase()
          .includes(value) ||
        String(student.studentId || "")
          .toLowerCase()
          .includes(value)
      );
    });
  }, [students, search]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredStudents.length / rowsPerPage)
  );

  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, rowsPerPage]);

  const getStudentName = (student) =>
    [
      student.firstName,
      student.middleName,
      student.lastName,
    ]
      .filter(Boolean)
      .join(" ") || "—";

  const handleStatusChange = (studentId, status) => {
    setStatuses((previous) => ({
      ...previous,
      [studentId]: status,
    }));

    
  };

  const getSavedStatus = (studentId) => {
    const record = attendance.find((item) => {
      const id =
        item.student?._id ||
        item.studentId?._id ||
        item.studentId;

      return String(id) === String(studentId);
    });

    return record?.status || "";
  };

  // Save attendance for one student
  const handleSave = async (student) => {
    const studentId = student._id;
    const status = statuses[studentId];

    if (!status) {
      showWarning("Please select Present, Leave or Absent.");
      return;
    }

    try {
      setSavingStudent(studentId);
  

      const response = await api.post(ATTENDANCE_API, {
        studentId,
        date,
        className,
        section,
        status,
      });

      // Refresh saved records
      const refreshed = await api.get(
        `${ATTENDANCE_API}/by-date`,
        {
          params: { date, className, section },
        }
      );

      if (refreshed.data?.success) {
        setAttendance(refreshed.data.data || []);
      }

      showSuccess(
        response.data?.message ||
          `Attendance saved for ${getStudentName(student)}.`
      );
    } catch (err) {
      console.error("Save student attendance error:", err);

      showError(
        err.response?.data?.message ||
          "Unable to save student attendance."
      );
    } finally {
      setSavingStudent("");
    }
  };

  const formattedDate = date
    ? new Date(`${date}T00:00:00`).toLocaleDateString(
        "en-GB",
        {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }
      )
    : "";

  if (!className || !section || !date) {
    return (
      <Layout>
        <div className="mark-student-attendance-page">
          {/* <div className="mark-student-heading">
            Attendance / Mark Student Attendance
          </div> */}
          <PageTitle
  section="Attendance"
  title="Mark Student Attendance"
/>

          <div className="mark-student-no-data">
            <h3>Attendance details are missing</h3>
            <p>Please select a class, section and date first.</p>
            <button onClick={() => navigate("/student-attendance")}>
              Select Class and Date
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mark-student-attendance-page">

        <div className="mark-student-heading">
          <i className="bi bi-grid-fill"></i>
          <span>Attendance</span>
          <i className="bi bi-chevron-right"></i>
          <strong>Mark Student Attendance</strong>
        </div>

        <section className="mark-student-card">

          <div className="mark-student-title-row">
            <h2>Mark Student Attendance</h2>
            <span>{formattedDate}</span>
          </div>

          <div className="mark-student-class-info">
            Class {className} | Section {section}
          </div>

          <div className="mark-student-legend">
            <span><b className="student-legend-p">P</b> Present</span>
            <span><b className="student-legend-l">L</b> Leave</span>
            <span><b className="student-legend-a">A</b> Absent</span>
          </div>

          

          <div className="mark-student-search">
            <input
              type="text"
              placeholder="Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <i className="bi bi-search"></i>
          </div>

          <div className="mark-student-table-wrapper">
            <table className="mark-student-table">
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Student Name</th>
                  <th>Student ID</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="4" className="mark-student-empty">
                      Loading students...
                    </td>
                  </tr>
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="mark-student-empty">
                      No students found for this class and section.
                    </td>
                  </tr>
                ) : (
                  paginatedStudents.map((student) => {
                    const studentId = student._id;
                    const selectedStatus = statuses[studentId] || "";
                    const savedStatus = getSavedStatus(studentId);
                    const isSaving = savingStudent === studentId;

                    return (
                      <tr key={studentId}>
                        <td>{student.rollNumber || "—"}</td>

                        <td>{getStudentName(student)}</td>

                        <td>{student.studentId || "—"}</td>

                        <td>
                          <div className="mark-student-status-actions">
                            <button
                              type="button"
                              title="Present"
                              className={`student-status-btn present ${
                                selectedStatus === "Present" ? "selected" : ""
                              }`}
                              onClick={() =>
                                handleStatusChange(studentId, "Present")
                              }
                            >
                              P
                            </button>

                            <button
                              type="button"
                              title="Leave"
                              className={`student-status-btn leave ${
                                selectedStatus === "Leave" ? "selected" : ""
                              }`}
                              onClick={() =>
                                handleStatusChange(studentId, "Leave")
                              }
                            >
                              L
                            </button>

                            <button
                              type="button"
                              title="Absent"
                              className={`student-status-btn absent ${
                                selectedStatus === "Absent" ? "selected" : ""
                              }`}
                              onClick={() =>
                                handleStatusChange(studentId, "Absent")
                              }
                            >
                              A
                            </button>

                            <button
                              type="button"
                              className="mark-student-save-btn"
                              disabled={!selectedStatus || isSaving}
                              onClick={() => handleSave(student)}
                            >
                              {isSaving ? "Saving..." : "Save"}
                            </button>

                            {savedStatus && (
                              <span className="mark-student-saved">
                                Saved
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="mark-student-pagination">
            <div className="mark-student-rows">
              <span>Rows per page:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => setRowsPerPage(Number(e.target.value))}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={15}>15</option>
              </select>
            </div>

            <span>
              {filteredStudents.length === 0
                ? "0 of 0"
                : `${(currentPage - 1) * rowsPerPage + 1} - ${Math.min(
                    currentPage * rowsPerPage,
                    filteredStudents.length
                  )} of ${filteredStudents.length}`}
            </span>

            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              <i className="bi bi-chevron-left"></i>
            </button>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              <i className="bi bi-chevron-right"></i>
            </button>
          </div>
        </section>
      </div>
    </Layout>
  );
}

export default MarkStudentAttendance;
