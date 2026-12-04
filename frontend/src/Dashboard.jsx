

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import "./Dashboard.css";
import { showSuccess, showError } from "./utils/toast";

const API_URL = "http://localhost:5000/api/dashboard/stats";
const ANNOUNCEMENT_URL = "http://localhost:5000/api/announcements";

function Dashboard() {
  const [currentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

  const userRole = currentUser?.role?.toLowerCase() || "";
  const userName = currentUser?.name || "User";

  const isAdmin = userRole === "admin";
  const isTeacher = userRole === "teacher";
  const isStudent = userRole === "student";
  const isLibrarian = userRole === "librarian";

  const [dashboardData, setDashboardData] = useState({
    totalStudents: 0,
    totalEmployees: 0,
    totalIncome: 0,
    totalExpenses: 0,
    attendance: {
      present: 0,
      absent: 0,
      leave: 0,
    },
    attendancePercentage: 0,
  });

  const [loading, setLoading] = useState(true);
  

  const [calendarDate, setCalendarDate] = useState(new Date());

  // Announcement states
  const [announcements, setAnnouncements] = useState([]);
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementMessage, setAnnouncementMessage] = useState("");
  const [announcementLoading, setAnnouncementLoading] = useState(false);
  

  // =====================================
  // FETCH ADMIN DASHBOARD STATISTICS
  // =====================================

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!isAdmin) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        

        const token = localStorage.getItem("token");

        const response = await axios.get(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.data?.success) {
          const data = response.data.data || {};

          setDashboardData((previous) => ({
            ...previous,
            ...data,
            attendance: {
              ...previous.attendance,
              ...(data.attendance || {}),
            },
          }));
        } else {
          showError("Unable to load dashboard statistics.");
        }
      } catch (err) {
        console.error("Dashboard API error:", err);

        showError(
          err.response?.data?.message ||
            "Unable to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [isAdmin]);

  // =====================================
  // FETCH ANNOUNCEMENTS FOR ALL USERS
  // =====================================

  const fetchAnnouncements = async () => {
    try {
      

      const token = localStorage.getItem("token");

      const response = await axios.get(ANNOUNCEMENT_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data?.success) {
        setAnnouncements(response.data.data || []);
      }
    } catch (err) {
      console.error("Announcement loading error:", err);

      showError(
        err.response?.data?.message ||
          "Unable to load announcements."
      );
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  // =====================================
  // ADMIN PUBLISHES ANNOUNCEMENT
  // =====================================

  const handlePublishAnnouncement = async (e) => {
    e.preventDefault();

    try {
      setAnnouncementLoading(true);
      
      

      const token = localStorage.getItem("token");

      const response = await axios.post(
        ANNOUNCEMENT_URL,
        {
          title: announcementTitle.trim(),
          message: announcementMessage.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setAnnouncementTitle("");
      setAnnouncementMessage("");

     showSuccess(
  response.data.message ||
    "Announcement published successfully."
);

      await fetchAnnouncements();
    } catch (err) {
      console.error("Publish announcement error:", err);

      showError(
        err.response?.data?.message ||
          "Unable to publish announcement."
      );
    } finally {
      setAnnouncementLoading(false);
    }
  };

  // =====================================
  // CALENDAR
  // =====================================

  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();

  const monthName = calendarDate.toLocaleString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startingSpaces = (firstDay + 6) % 7;

  const calendarCells = [
    ...Array(startingSpaces).fill(null),
    ...Array.from(
      { length: daysInMonth },
      (_, index) => index + 1
    ),
  ];

  const today = new Date();

  const changeMonth = (amount) => {
    setCalendarDate(
      new Date(year, month + amount, 1)
    );
  };

  // =====================================
  // DASHBOARD CALCULATIONS
  // =====================================

  const attendancePercentage = Math.min(
    100,
    Math.max(
      0,
      Number(dashboardData.attendancePercentage) || 0
    )
  );

  const presentCount =
    dashboardData.attendance?.present || 0;

  const absentCount =
    dashboardData.attendance?.absent || 0;

  const leaveCount =
    dashboardData.attendance?.leave || 0;

  const attendanceTotal =
    presentCount + absentCount + leaveCount;

  const attendanceGradient = `conic-gradient(
    #269ce9 0% ${attendancePercentage}%,
    #e9eaf0 ${attendancePercentage}% 100%
  )`;

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  return (
    <Layout>
      <div className="dashboard-container">
        <main className="dashboard-main-content">

          {/* PAGE TITLE */}
          <PageTitle
            section=""
            title="Dashboard"
          />

          {/* ERROR */}
          
          {/* =====================================
              ADMIN STATISTICS
          ===================================== */}

          {isAdmin && (
            <section className="statistics-grid">

              <Link
                to="/StudentList"
                className="stat-card students-stat"
              >
                <div className="stat-icon">👨‍🎓</div>

                <div className="stat-info">
                  <p>Total Students</p>

                  <h2>
                    {loading
                      ? "..."
                      : dashboardData.totalStudents}
                  </h2>

                  <span>Registered students</span>
                </div>

                <i className="bi bi-arrow-up-right stat-arrow"></i>
              </Link>

              <Link
                to="/ViewAllEmployee"
                className="stat-card employee-stat"
              >
                <div className="stat-icon">👨‍💼</div>

                <div className="stat-info">
                  <p>Total Employees</p>

                  <h2>
                    {loading
                      ? "..."
                      : dashboardData.totalEmployees}
                  </h2>

                  <span>Registered employees</span>
                </div>

                <i className="bi bi-arrow-up-right stat-arrow"></i>
              </Link>

              <Link
                to="/ViewAllEmployee"
                className="stat-card staff-stat"
              >
                <div className="stat-icon">👥</div>

                <div className="stat-info">
                  <p>Working Staff</p>

                  <h2>
                    {loading
                      ? "..."
                      : dashboardData.totalEmployees}
                  </h2>

                  <span>Total employees</span>
                </div>

                <i className="bi bi-arrow-up-right stat-arrow"></i>
              </Link>

              <Link
                to="/fee-collection-reports"
                className="stat-card income-stat"
              >
                <div className="stat-icon">💰</div>

                <div className="stat-info">
                  <p>Total Income</p>

                  <h2 className="income-value">
                    {loading
                      ? "..."
                      : formatCurrency(
                          dashboardData.totalIncome
                        )}
                  </h2>

                  <span>Total recorded fee payments</span>
                </div>

                <i className="bi bi-arrow-up-right stat-arrow"></i>
              </Link>

            </section>
          )}

          {/* =====================================
              WELCOME + ATTENDANCE
          ===================================== */}

          <section
            className={`top-grid ${
              isAdmin ? "" : "top-grid-single"
            }`}
          >
            <div className="welcome-card">
              <div className="welcome-text">

                <h1>
                  Hello <span>{userName},</span>
                </h1>

                <h3>Welcome back!</h3>

                <p>
                  {isStudent
                    ? "Welcome to your student dashboard."
                    : isTeacher
                    ? "Manage your teaching activities from one place."
                    : isLibrarian
                    ? "Manage your library activities from one place."
                    : "Manage your school activities from one place."}
                </p>

                <p>
                  {isStudent
                    ? "Stay updated with your timetable and school announcements."
                    : isTeacher
                    ? "Monitor your classes, students and timetable."
                    : isLibrarian
                    ? "Manage books and library activities."
                    : "Monitor students, employees, fees and attendance."}
                </p>

                <p>
                  Your school management dashboard is ready.
                </p>

              </div>

              <div className="welcome-illustration">
                🎓
              </div>
            </div>

            {isAdmin && (
              <Link
                to="/view-attendance"
                className="attendance-card"
              >
                <div className="card-heading">
                  <h3>Student Attendance</h3>
                  <span>Today</span>
                </div>

                <div className="attendance-legend">
                  <span>
                    <i className="present-dot"></i>
                    Present ({presentCount})
                  </span>

                  <span>
                    <i className="absent-dot"></i>
                    Absent ({absentCount})
                  </span>
                </div>

                <div
                  className="donut-chart"
                  style={{
                    background: attendanceGradient,
                  }}
                >
                  <div className="donut-inner">
                    {loading
                      ? "..."
                      : `${attendancePercentage}%`}
                  </div>
                </div>

                <div className="attendance-footer">
                  <span>
                    {attendanceTotal} attendance records
                  </span>

                  <span>Overall Attendance</span>
                </div>

                {leaveCount > 0 && (
                  <p className="attendance-leave">
                    Leave: {leaveCount}
                  </p>
                )}

                <span className="card-view-link">
                  View attendance
                  <i className="bi bi-arrow-right"></i>
                </span>
              </Link>
            )}
          </section>

          {/* =====================================
              QUICK ACTIONS
          ===================================== */}

          <section className="quick-actions">

            {isAdmin && (
              <>
                <Link
                  to="/fee-collection-reports"
                  className="quick-card"
                >
                  <span>📄</span>
                  <p>Fees Details</p>
                </Link>

                <Link
                  to="/student-attendance"
                  className="quick-card"
                >
                  <span>▣</span>
                  <p>Attendance</p>
                </Link>

                <Link
                  to="/view-timetable"
                  className="quick-card"
                >
                  <span>⏱️</span>
                  <p>Time Table</p>
                </Link>

                <Link
                  to="/exam"
                  className="quick-card"
                >
                  <span>📝</span>
                  <p>Exam</p>
                </Link>
              </>
            )}

            {isTeacher && (
              <>
                <Link
                  to="/student-attendance"
                  className="quick-card"
                >
                  <span>▣</span>
                  <p>Attendance</p>
                </Link>

                <Link
                  to="/view-timetable"
                  className="quick-card"
                >
                  <span>⏱️</span>
                  <p>Time Table</p>
                </Link>

                <Link
                  to="/my-employment"
                  className="quick-card"
                >
                  <span>👨‍🏫</span>
                  <p>My Employment</p>
                </Link>

                <Link
                  to="/my-employee-attendance"
                  className="quick-card"
                >
                  <span>📅</span>
                  <p>My Attendance</p>
                </Link>
              </>
            )}

            {isStudent && (
              <>
                <Link
                  to="/view-timetable"
                  className="quick-card"
                >
                  <span>⏱️</span>
                  <p>My Time Table</p>
                </Link>

                <Link
                  to="/my-attendance"
                  className="quick-card"
                >
                  <span>📅</span>
                  <p>My Attendance</p>
                </Link>

                <Link
                  to="/my-fees"
                  className="quick-card"
                >
                  <span>💰</span>
                  <p>My Fees</p>
                </Link>
              </>
            )}

            {isLibrarian && (
              <>
                <Link
                  to="/library-books"
                  className="quick-card"
                >
                  <span>📚</span>
                  <p>Library Books</p>
                </Link>
              </>
            )}

          </section>

          {/* =====================================
              ADMIN FEES COLLECTION
          ===================================== */}

          {isAdmin && (
            <Link
              to="/fee-collection-reports"
              className="chart-card fees-chart-card"
            >
              <div className="chart-header">
                <div>
                  <h3>Total Fees Collection</h3>
                  <p>Payment collection overview</p>
                </div>

                <i className="bi bi-arrow-up-right"></i>
              </div>

              <div className="chart-empty">
                <span>📊</span>

                <p>
                  Your total recorded fee collection is{" "}
                  <strong>
                    {loading
                      ? "Loading..."
                      : formatCurrency(
                          dashboardData.totalIncome
                        )}
                  </strong>.
                </p>

                <small>
                  Click to view fee collection reports.
                </small>
              </div>
            </Link>
          )}

          {/* =====================================
              EXPENSE + CALENDAR
          ===================================== */}

          <section
            className={`lower-dashboard-grid ${
              isAdmin ? "" : "lower-dashboard-single"
            }`}
          >
            
{isAdmin && (
  <Link
    to="/view-expenses"
    className="chart-card expense-card"
    style={{
      textDecoration: "none",
      color: "inherit",
    }}
  >
    <div className="chart-header">
      <div>
        <h3>Total Expenses</h3>
        <p>Expense records overview</p>
      </div>

      <i className="bi bi-arrow-up-right"></i>
    </div>

    <div className="chart-empty">
      <span>💼</span>

      <p>
        Your total recorded expenses are{" "}
        <strong>
          {loading
            ? "Loading..."
            : formatCurrency(dashboardData.totalExpenses)}
        </strong>.
      </p>

      <small>
        Click to view all expense records.
      </small>
    </div>
  </Link>
)}
            {/* CALENDAR */}
            <div className="calendar-card">
              <div className="section-title">
                <h3>Events Calendar</h3>
              </div>

              <div className="calendar-month">
                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  aria-label="Previous month"
                >
                  ‹
                </button>

                <span>{monthName}</span>

                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  aria-label="Next month"
                >
                  ›
                </button>
              </div>

              <div className="calendar-week">
                {[
                  "MO",
                  "TU",
                  "WE",
                  "TH",
                  "FR",
                  "SA",
                  "SU",
                ].map((day) => (
                  <span key={day}>{day}</span>
                ))}
              </div>

              <div className="calendar-days">
                {calendarCells.map((day, index) => (
                  <span
                    key={index}
                    className={
                      day === today.getDate() &&
                      month === today.getMonth() &&
                      year === today.getFullYear()
                        ? "selected-day"
                        : ""
                    }
                  >
                    {day || ""}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* =====================================
              ANNOUNCEMENTS + MESSAGES
          ===================================== */}

          <section className="bottom-dashboard-grid">

            {/* ANNOUNCEMENTS */}
            <div className="announcement-card">

              <div className="section-title">
                <h3>
                  <i className="bi bi-megaphone-fill"></i>
                  Announcements
                </h3>
              </div>

              {/* Admin-only announcement form */}
              {isAdmin && (
                <form
                  className="announcement-form"
                  onSubmit={handlePublishAnnouncement}
                >
                  <h4>Publish New Announcement</h4>

                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter announcement title"
                    value={announcementTitle}
                    onChange={(e) =>
                      setAnnouncementTitle(e.target.value)
                    }
                    maxLength={150}
                    required
                  />

                  <textarea
                    className="form-control"
                    placeholder="Write your announcement..."
                    value={announcementMessage}
                    onChange={(e) =>
                      setAnnouncementMessage(e.target.value)
                    }
                    rows="3"
                    required
                  />

                  <button
                    type="submit"
                    className="announcement-publish-btn"
                    disabled={announcementLoading}
                  >
                    <i className="bi bi-send-fill"></i>

                    {announcementLoading
                      ? "Publishing..."
                      : "Publish Announcement"}
                  </button>
                </form>
              )}

              

              {/* Announcement list for all logged-in users */}
              <div className="announcement-list">

                {announcements.length === 0 ? (
                  <div className="empty-dashboard-section">
                    <span>📢</span>
                    <p>No announcements available.</p>
                    <small>
                      School announcements will appear here.
                    </small>
                  </div>
                ) : (
                  announcements.map((announcement) => (
                    <div
                      className="announcement-item"
                      key={announcement._id}
                    >
                      <div className="announcement-item-header">
                        <h4>{announcement.title}</h4>

                        <span>
                          {announcement.createdAt
                            ? new Date(
                                announcement.createdAt
                              ).toLocaleDateString("en-IN")
                            : ""}
                        </span>
                      </div>

                      <p>{announcement.message}</p>

                      <small>
                        Posted by:{" "}
                        {announcement.createdBy?.name || "Admin"}
                      </small>
                    </div>
                  ))
                )}

              </div>
            </div>

            {/* MESSAGES */}
            

          </section>

        </main>
      </div>
    </Layout>
  );
}

export default Dashboard;
