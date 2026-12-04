
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "./components/Layout";
import "./EmployeeAttendance.css";
import PageTitle from "./components/PageTitle";
import { showWarning } from "./utils/toast";

function AddEmployeeAttendance() {
  const navigate = useNavigate();

  const [date, setDate] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!date) {
      showWarning("Please select attendance date.");
      return;
    }

    navigate(`/mark-employee-attendance?date=${date}`);
  };

  return (
    <Layout>
      <div className="add-employee-attendance-page">

        {/* Breadcrumb */}
        {/* <div className="add-attendance-heading">
          <i className="bi bi-grid-fill"></i>
          <span>Attendance</span>
          <i className="bi bi-chevron-right"></i>
          <strong>Employee Attendance</strong>
        </div> */}
        <PageTitle
  section="Attendance"
  title="Employee Attendance"
/>

        {/* Date form */}
        <div className="add-attendance-card">

          <div className="add-attendance-card-header">
            Add / Update Attendance
          </div>

          <form
            className="add-attendance-form"
            onSubmit={handleSubmit}
          >
            <div className="add-attendance-field">
              <label htmlFor="attendanceDate">
                Date
              </label>

              <input
                id="attendanceDate"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="add-attendance-submit"
            >
              Submit
            </button>
          </form>

        </div>
      </div>
    </Layout>
  );
}

export default AddEmployeeAttendance;
