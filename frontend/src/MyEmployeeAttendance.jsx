import React, { useEffect, useState } from "react";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import "./MyEmployeeAttendance.css";
import { showError } from "./utils/toast";

function MyEmployeeAttendance() {
  const [attendance, setAttendance] = useState([]);
  const [employee, setEmployee] = useState(null);
  const [summary, setSummary] = useState({
    present: 0,
    absent: 0,
    leave: 0,
    totalDays: 0,
  });
  const [loading, setLoading] = useState(true);
  

  useEffect(() => {
    fetchMyAttendance();
  }, []);

  const fetchMyAttendance = async () => {
    try {
      setLoading(true);
      

      const response = await api.get("/employee-attendance/my");

      if (response.data.success) {
        setEmployee(response.data.employee);
        setSummary(response.data.summary);
        setAttendance(response.data.data || []);
      } else {
        showError(
          response.data.message || "Unable to load attendance."
        );
      }
    } catch (err) {
        console.error("My employee attendance error:", err);
        showError(
          err.response?.data?.message ||
            "Unable to retrieve your attendance. Please try again."
        );
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "-";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const percentage =
    summary.totalDays > 0
      ? ((summary.present / summary.totalDays) * 100).toFixed(1)
      : "0.0";

  return (
    <Layout>
      <div className="my-employee-attendance-page">
        <PageTitle title="My Attendance" />

        {employee && (
          <div className="my-attendance-employee">
            <div>
              <h3>{employee.name}</h3>
              <p>Employee ID: {employee.employeeId}</p>
              <span>{employee.role}</span>
            </div>
            <div className="my-attendance-percentage">
              <strong>{percentage}%</strong>
              <span>Attendance Percentage</span>
            </div>
          </div>
        )}

        {loading && (
          <div className="my-attendance-message">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p>Loading your attendance...</p>
          </div>
        )}

        {/* {!loading && error && (
          <div className="my-attendance-error">
            <i className="bi bi-exclamation-circle"></i>
            <p>{error}</p>
            <button onClick={fetchMyAttendance}>
              Try Again
            </button>
          </div>
        )} */}

        {!loading &&  (
          <>
            <div className="my-attendance-summary">
              <div className="my-attendance-card present-card">
                <div className="my-attendance-icon">
                  <i className="bi bi-check-circle"></i>
                </div>
                <div>
                  <span>Present Days</span>
                  <h2>{summary.present}</h2>
                </div>
              </div>

              <div className="my-attendance-card absent-card">
                <div className="my-attendance-icon">
                  <i className="bi bi-x-circle"></i>
                </div>
                <div>
                  <span>Absent Days</span>
                  <h2>{summary.absent}</h2>
                </div>
              </div>

              <div className="my-attendance-card leave-card">
                <div className="my-attendance-icon">
                  <i className="bi bi-calendar-minus"></i>
                </div>
                <div>
                  <span>Leave Days</span>
                  <h2>{summary.leave}</h2>
                </div>
              </div>

              <div className="my-attendance-card total-card">
                <div className="my-attendance-icon">
                  <i className="bi bi-calendar-check"></i>
                </div>
                <div>
                  <span>Total Recorded Days</span>
                  <h2>{summary.totalDays}</h2>
                </div>
              </div>
            </div>

            <div className="my-attendance-table-section">
              <div className="my-attendance-table-heading">
                <h3>
                  <i className="bi bi-calendar-week"></i>
                  Attendance History
                </h3>
                <span>{attendance.length} Records</span>
              </div>

              {attendance.length === 0 ? (
                <div className="my-attendance-empty">
                  <i className="bi bi-calendar-x"></i>
                  <p>No attendance records found.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table my-attendance-table">
                    <thead>
                      <tr>
                        <th>Sl. No.</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Remarks</th>
                      </tr>
                    </thead>

                    <tbody>
                      {attendance.map((item, index) => (
                        <tr key={item._id}>
                          <td>{index + 1}</td>
                          <td>{formatDate(item.date)}</td>
                          <td>
                            <span
                              className={`my-attendance-status ${String(
                                item.status
                              ).toLowerCase()}`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td>{item.remarks || "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}

export default MyEmployeeAttendance;