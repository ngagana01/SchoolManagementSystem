
import React, { useEffect, useState } from "react";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import "./MyAttendance.css";
import { showError } from "./utils/toast";

export default function MyAttendance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        setLoading(true);
        

        const response = await api.get("/student-attendance/my");

        setRecords(response.data?.data || []);
      } catch (err) {
        console.error("My attendance error:", err);

        showError(
          err.response?.data?.message ||
            "Unable to load your attendance."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, []);

  const presentCount = records.filter(
    (item) => item.status === "Present"
  ).length;

  const absentCount = records.filter(
    (item) => item.status === "Absent"
  ).length;

  const leaveCount = records.filter(
    (item) => item.status === "Leave"
  ).length;

  const total = records.length;

  const attendancePercentage =
    total > 0
      ? ((presentCount / total) * 100).toFixed(1)
      : "0.0";

  const formatDate = (date) => {
    if (!date) return "—";

    const [year, month, day] = String(date).split("-");

    if (!year || !month || !day) return date;

    return `${day}-${month}-${year}`;
  };

  return (
    <Layout>
      <div className="my-attendance-page">

        <PageTitle
          section="Attendance"
          title="My Attendance"
        />

        {loading && (
          <div className="my-attendance-message">
            Loading your attendance...
          </div>
        )}

        

        {!loading && (
          <>
            <div className="my-attendance-summary">

              <div className="attendance-summary-card total-card">
                <div className="attendance-card-icon">
                  <i className="bi bi-calendar-check"></i>
                </div>
                <div>
                  <h3>{total}</h3>
                  <p>Total Records</p>
                </div>
              </div>

              <div className="attendance-summary-card present-card">
                <div className="attendance-card-icon">
                  <i className="bi bi-check-circle"></i>
                </div>
                <div>
                  <h3>{presentCount}</h3>
                  <p>Present</p>
                </div>
              </div>

              <div className="attendance-summary-card absent-card">
                <div className="attendance-card-icon">
                  <i className="bi bi-x-circle"></i>
                </div>
                <div>
                  <h3>{absentCount}</h3>
                  <p>Absent</p>
                </div>
              </div>

              <div className="attendance-summary-card leave-card">
                <div className="attendance-card-icon">
                  <i className="bi bi-calendar-minus"></i>
                </div>
                <div>
                  <h3>{leaveCount}</h3>
                  <p>Leave</p>
                </div>
              </div>

            </div>

            <div className="attendance-percentage-card">
              <div>
                <h3>Attendance Percentage</h3>
                <p>Your overall attendance</p>
              </div>

              <strong>{attendancePercentage}%</strong>
            </div>

            <div className="my-attendance-table-card">

              <div className="my-attendance-table-heading">
                <div>
                  <h3>Attendance History</h3>
                  <p>View your daily attendance records</p>
                </div>
                <span>{total} Records</span>
              </div>

              {records.length === 0 ? (
                <div className="my-attendance-empty">
                  <i className="bi bi-calendar-x"></i>
                  <h4>No Attendance Records</h4>
                  <p>
                    Your attendance records will appear here
                    once your teacher marks attendance.
                  </p>
                </div>
              ) : (
                <div className="my-attendance-table-wrapper">
                  <table className="my-attendance-table">
                    <thead>
                      <tr>
                        <th>Sl. No.</th>
                        <th>Date</th>
                        <th>Class</th>
                        <th>Section</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {records.map((record, index) => (
                        <tr key={record._id}>
                          <td>{index + 1}</td>
                          <td>{formatDate(record.date)}</td>
                          <td>{record.className}</td>
                          <td>{record.section}</td>
                          <td>
                            <span
                              className={`attendance-status-badge ${String(
                                record.status
                              ).toLowerCase()}`}
                            >
                              {record.status}
                            </span>
                          </td>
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
