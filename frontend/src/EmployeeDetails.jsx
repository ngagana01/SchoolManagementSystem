
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "./utils/api";
import Layout from "./components/Layout";
import "./EmployeeDetails.css";
import PageTitle from "./components/PageTitle";
import { showError } from "./utils/toast";

const SERVER_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

function EmployeeDetails() {
  const { id } = useParams();

  const [employee, setEmployee] = useState(null);
  const [attendanceSummary, setAttendanceSummary] = useState(null);
  
const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [attendanceLoading, setAttendanceLoading] = useState(true);

  const [error, setError] = useState("");
  const [attendanceError, setAttendanceError] = useState("");

  // Fetch employee details and attendance summary
  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      setAttendanceLoading(true);
      setError("");
      setAttendanceError("");

      // Fetch employee profile
      const employeeRequest = api.get(`/employees/${id}`);

      // Fetch employee attendance summary
      const attendanceRequest = api.get(
        `/employee-attendance/employee/${id}/summary`
      );

      const [employeeResult, attendanceResult] =
        await Promise.allSettled([
          employeeRequest,
          attendanceRequest,
        ]);

      // Handle employee details
      if (employeeResult.status === "fulfilled") {
        const response = employeeResult.value;

        if (response.data.success && response.data.data) {
          setEmployee(response.data.data);
        } else {
          setError("Employee details not found.");
           showError("Employee details not found.");
        }
      } else {
        console.error(
          "Error fetching employee:",
          employeeResult.reason.response?.data ||
            employeeResult.reason.message
        );

         const errorMessage =
    employeeResult.reason.response?.data?.message ||
    "Unable to load employee details.";

  setError(errorMessage);
  showError(errorMessage);
}

      // Handle attendance summary
      if (attendanceResult.status === "fulfilled") {
        const response = attendanceResult.value;

        if (response.data.success) {
  setAttendanceSummary(response.data.summary);
  setAttendanceRecords(
    Array.isArray(response.data.data) ? response.data.data : []
  );
}  else {
  const errorMessage =
    "Unable to load attendance statistics.";

  setAttendanceError(errorMessage);
  showError(errorMessage);
}
      } else {
        console.error(
          "Error fetching employee attendance:",
          attendanceResult.reason.response?.data ||
            attendanceResult.reason.message
        );

        const errorMessage =
    attendanceResult.reason.response?.data?.message ||
    "Unable to load attendance statistics.";

  setAttendanceError(errorMessage);
  showError(errorMessage);
}

      setLoading(false);
      setAttendanceLoading(false);
    };

    if (id) {
      fetchDetails();
    }
  }, [id]);

  // Format date
  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  // Format salary
  const formatSalary = (salary) => {
    if (salary === null || salary === undefined || salary === "") {
      return "—";
    }

    return `₹${Number(salary).toLocaleString("en-IN")}`;
  };

  // Loading screen
  if (loading) {
    return (
      <Layout>
        <div className="employee-details-page">
          <PageTitle
            section="Employee"
            title="Employee Details"
          />

          <div className="text-center mt-5">
            <div className="spinner-border text-primary">
              <span className="visually-hidden">Loading...</span>
            </div>

            <p className="mt-2">
              Loading employee details...
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  // Error screen
  if (error || !employee) {
    return (
      <Layout>
        <div className="employee-details-page">
          <PageTitle
            section="Employee"
            title="Employee Details"
          />

          <div className="employee-details-error mt-4">
  Unable to display employee details. Please try again.
</div>
        </div>
      </Layout>
    );
  }

  // Employee photo
  const photoUrl = employee.employeePhoto
    ? employee.employeePhoto.startsWith("http")
      ? employee.employeePhoto
      : `${SERVER_URL}${
          employee.employeePhoto.startsWith("/") ? "" : "/"
        }${employee.employeePhoto}`
    : "";

  const isActive = employee.isActive !== false;

  // Attendance values
  const present = attendanceSummary?.present || 0;
  const absent = attendanceSummary?.absent || 0;
  const leave = attendanceSummary?.leave || 0;
  const totalDays = attendanceSummary?.totalDays || 0;

  const presentPercentage =
    attendanceSummary?.presentPercentage || 0;

  const absentPercentage =
    attendanceSummary?.absentPercentage || 0;

  const leavePercentage =
    attendanceSummary?.leavePercentage || 0;

  // Calculate chart sections
  const presentEnd = presentPercentage;
  const absentEnd = presentPercentage + absentPercentage;

  const chartBackground =
    totalDays > 0
      ? `conic-gradient(
          #45bd89 0% ${presentEnd}%,
          #f04e18 ${presentEnd}% ${absentEnd}%,
          #ffb52d ${absentEnd}% 100%
        )`
      : "#eeeeee";

  // Reusable detail row
  const Detail = ({ label, value }) => (
    <div className="employee-detail-row">
      <span className="employee-detail-label">
        {label}
      </span>

      <span className="employee-detail-value">
        {value === 0 ? 0 : value || "—"}
      </span>
    </div>
  );

  return (
    <Layout>
      <div className="employee-details-page">

        {/* Page title */}
        <PageTitle
          section="Employee"
          title="Employee Details"
        />

        {/* Employee status */}
        <div className="mb-3 mt-3">
          <span
            className={`badge ${
              isActive ? "bg-success" : "bg-danger"
            }`}
          >
            {isActive
              ? "Active Employee"
              : "Inactive Employee"}
          </span>
        </div>

        {/* Main layout */}
        <div className="employee-details-layout">

          {/* LEFT: Employee profile */}
          <section className="employee-profile-card">

            {/* Profile banner */}
            <div className="employee-profile-banner">

              <div className="employee-profile-icon">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={employee.name || "Employee"}
                    className="employee-profile-photo"
                  />
                ) : (
                  <i className="bi bi-person-circle"></i>
                )}
              </div>

              <div className="employee-banner-decoration">
                <i className="bi bi-clipboard2-data-fill"></i>
              </div>

            </div>

            {/* Employee name and designation */}
            <div className="employee-profile-heading">
              <h2>{employee.name || "Employee"}</h2>

              <span className="employee-role-badge">
                {employee.role || "Employee"}
              </span>
            </div>

            {/* Employee information */}
            <div className="employee-information-grid">

              {/* Personal and employment details */}
              <div className="employee-information-box">

                <Detail
                  label="Registration No"
                  value={employee.employeeId}
                />

                <Detail
                  label="Employee Role"
                  value={employee.role}
                />

                <Detail
                  label="Monthly Salary"
                  value={formatSalary(employee.monthlySalary)}
                />

                <Detail
                  label="Joining Date"
                  value={formatDate(employee.dateOfJoining)}
                />

                <Detail
                  label="Date of Birth"
                  value={formatDate(employee.dateOfBirth)}
                />

              </div>

              {/* Contact details */}
              <div className="employee-information-box">

                <Detail
                  label="Contact"
                  value={employee.contact}
                />

                <Detail
                  label="Email"
                  value={employee.email}
                />

                <Detail
                  label="Gender"
                  value={employee.gender}
                />

                <Detail
                  label="Blood Group"
                  value={employee.bloodGroup}
                />

                <Detail
                  label="National ID"
                  value={employee.nationalId}
                />

              </div>

              {/* Additional information */}
              <div className="employee-information-box employee-extra-information">

                <Detail
                  label="Father/Husband Name"
                  value={employee.fatherOrHusbandName}
                />

                <Detail
                  label="Experience"
                  value={employee.experience}
                />

                <Detail
                  label="Highest Qualification"
                  value={employee.highestQualification}
                />

                <Detail
                  label="Address"
                  value={employee.address}
                />

              </div>

            </div>
          </section>

          {/* RIGHT: Real attendance report */}
          <section className="employee-attendance-card">

            <div className="attendance-report-heading">
              <h3>Attendance Report</h3>
              <p>Employee Attendance</p>
            </div>

            <div className="attendance-report-content">

              {attendanceLoading ? (
                <div className="text-center w-100 p-4">
                  <div className="spinner-border spinner-border-sm text-primary"></div>
                  <p className="text-muted mt-2 mb-0">
                    Loading attendance...
                  </p>
                </div>
              ) : attendanceError ? (
                <div className="employee-attendance-error">
                  Attendance information is currently unavailable.
                </div>
              ) : (
                <>
                  {/* Attendance statistics */}
                  <div className="attendance-statistics">

                    <div className="attendance-stat-row">
                      <div className="attendance-stat-icon present-icon">
                        <i className="bi bi-check-circle-fill"></i>
                      </div>

                      <div>
                        <span className="attendance-stat-label">
                          Present
                        </span>

                        <strong>
                          {present} ({presentPercentage}%)
                        </strong>
                      </div>
                    </div>

                    <div className="attendance-stat-row">
                      <div className="attendance-stat-icon absent-icon">
                        <i className="bi bi-x-circle-fill"></i>
                      </div>

                      <div>
                        <span className="attendance-stat-label">
                          Absent
                        </span>

                        <strong>
                          {absent} ({absentPercentage}%)
                        </strong>
                      </div>
                    </div>

                    <div className="attendance-stat-row">
                      <div className="attendance-stat-icon leave-icon">
                        <i className="bi bi-calendar-minus-fill"></i>
                      </div>

                      <div>
                        <span className="attendance-stat-label">
                          Leave
                        </span>

                        <strong>
                          {leave} ({leavePercentage}%)
                        </strong>
                      </div>
                    </div>

                  </div>

                  {/* Attendance pie chart */}
                  <div className="attendance-chart-area">

                    <div
                      className="attendance-pie-chart"
                      style={{
                        background: chartBackground,
                      }}
                      title={`Total attendance records: ${totalDays}`}
                    >
                      {totalDays > 0 && (
                        <>
                          <span className="chart-label chart-label-present">
                            {presentPercentage}%
                          </span>

                          <span className="chart-label chart-label-absent">
                            {absentPercentage}%
                          </span>

                          <span className="chart-label chart-label-leave">
                            {leavePercentage}%
                          </span>
                        </>
                      )}
                    </div>

                    <div className="attendance-chart-legend">
                      <span>
                        <i className="legend-dot present-dot"></i>
                        Present
                      </span>

                      <span>
                        <i className="legend-dot absent-dot"></i>
                        Absent
                      </span>

                      <span>
                        <i className="legend-dot leave-dot"></i>
                        Leave
                      </span>
                    </div>

                    <p className="attendance-total-days">
                      Total Days: <strong>{totalDays}</strong>
                    </p>

                  </div>

                  {totalDays === 0 && (
                    <p className="attendance-no-records">
                      No attendance records found for this employee.
                    </p>
                  )}
                </>
              )}

            </div>
          </section>

        </div>
        {/* EMPLOYEE ATTENDANCE HISTORY */}
<section className="employee-attendance-history">

  <div className="attendance-history-heading">
    <div>
      <h3>Attendance History</h3>
      <p>Complete employee attendance records</p>
    </div>

    <span className="attendance-history-count">
      Total Records: {attendanceRecords.length}
    </span>
  </div>

  {attendanceLoading ? (
    <div className="text-center p-4">
      Loading attendance history...
    </div>
  ) : attendanceError ? (
    <div className="employee-attendance-error">
  Attendance information is currently unavailable.
</div>
  ) : attendanceRecords.length === 0 ? (
    <div className="attendance-history-empty">
      <i className="bi bi-calendar-x"></i>
      <p>No attendance records available.</p>
    </div>
  ) : (
    <div className="attendance-history-table-wrapper">
      <table className="attendance-history-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Date</th>
            <th>Status</th>
            <th>Remarks</th>
          </tr>
        </thead>

        <tbody>
          {attendanceRecords.map((record, index) => (
            <tr key={record._id || `${record.date}-${index}`}>
              <td>{index + 1}</td>

              <td>{formatDate(record.date)}</td>

              <td>
                <span
                  className={`attendance-history-status ${
                    String(record.status || "").toLowerCase()
                  }`}
                >
                  {record.status || "—"}
                </span>
              </td>

              <td>
                {record.remarks || "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}

</section>
      </div>
    </Layout>
  );
}

export default EmployeeDetails;
