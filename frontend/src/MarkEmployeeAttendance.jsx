
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import api from "./utils/api";
import { useSearchParams, useNavigate } from "react-router-dom";
import Layout from "./components/Layout";
import "./MarkEmployeeAttendance.css";
import PageTitle from "./components/PageTitle";
import {
  showSuccess,
  showError,
  showWarning,
} from "./utils/toast";

const EMPLOYEE_API = "http://localhost:5000/api/employees";

const ATTENDANCE_API =
  "http://localhost:5000/api/employee-attendance";

function MarkEmployeeAttendance() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const selectedDate = searchParams.get("date") || "";

  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [selectedStatuses, setSelectedStatuses] = useState({});

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [savingEmployee, setSavingEmployee] = useState("");

  
  // Load all employees
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await api.get(EMPLOYEE_API);

        if (response.data?.success) {
          setEmployees(response.data.data || []);
        } else {
          showError("Unable to load employees.");
        }
      } catch (err) {
        console.error("Fetch employees error:", err);

        showError(
          err.response?.data?.message ||
            "Unable to load employees. Check your backend."
        );
      } finally {
        setLoadingEmployees(false);
      }
    };

    fetchEmployees();
  }, []);

  // Load attendance for selected date
  useEffect(() => {
    if (!selectedDate) {
      setAttendance([]);
      setSelectedStatuses({});
      return;
    }

    let cancelled = false;

    const fetchAttendance = async () => {
      setLoadingAttendance(true);
      showError("");
      showSuccess("");

      try {
        const response = await api.get(
          `${ATTENDANCE_API}/by-date`,
          {
            params: { date: selectedDate },
          }
        );

        if (!cancelled && response.data?.success) {
          const records = response.data.data || [];

          setAttendance(records);

          const savedStatuses = {};

          records.forEach((record) => {
            const employeeId =
              record.employee?._id ||
              record.employeeId?._id ||
              record.employeeId;

            if (employeeId) {
              savedStatuses[String(employeeId)] = record.status;
            }
          });

          setSelectedStatuses(savedStatuses);
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Fetch attendance error:", err);

          showError(
            err.response?.data?.message ||
              "Unable to load attendance records."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingAttendance(false);
        }
      }
    };

    fetchAttendance();

    return () => {
      cancelled = true;
    };
  }, [selectedDate]);

  // Search employees
  const filteredEmployees = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return employees.filter((employee) => {
      const name = employee.name || "";
      const employeeId = employee.employeeId || "";
      const role = employee.role || "";

      return (
        name.toLowerCase().includes(searchValue) ||
        employeeId.toLowerCase().includes(searchValue) ||
        role.toLowerCase().includes(searchValue)
      );
    });
  }, [employees, search]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredEmployees.length / rowsPerPage)
  );

  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, rowsPerPage]);

  // Select attendance status
  const handleStatusChange = (employeeId, status) => {
    setSelectedStatuses((previous) => ({
      ...previous,
      [employeeId]: status,
    }));


  };

  // Find saved attendance status
  const getSavedStatus = (employeeId) => {
    const record = attendance.find((item) => {
      const id =
        item.employee?._id ||
        item.employeeId?._id ||
        item.employeeId;

      return String(id) === String(employeeId);
    });

    return record?.status || "";
  };

  // Save attendance for one employee
  const handleSaveAttendance = async (employee) => {
    const employeeId = employee._id;
    const status = selectedStatuses[employeeId];

    if (!selectedDate) {
      showWarning("Please select an attendance date first.");
      return;
    }

    if (!status) {
      showWarning("Please select Present, Leave or Absent.");
      return;
    }

    try {
      setSavingEmployee(employeeId);
      

      const response = await api.post(ATTENDANCE_API, {
        employeeId,
        date: selectedDate,
        status,
        remarks: "",
      });

      // Refresh attendance records
      const refreshed = await api.get(
        `${ATTENDANCE_API}/by-date`,
        {
          params: { date: selectedDate },
        }
      );

      if (refreshed.data?.success) {
        setAttendance(refreshed.data.data || []);
      }

      showSuccess(
        response.data?.message ||
          `Attendance saved for ${employee.name}.`
      );
    } catch (err) {
      console.error("Save attendance error:", err);

      showError(
        err.response?.data?.message ||
          "Unable to save attendance."
      );
    } finally {
      setSavingEmployee("");
    }
  };

  // Date formatting
  const formattedDate = selectedDate
    ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
        "en-GB",
        {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }
      )
    : "";

  // Missing date check
  if (!selectedDate) {
    return (
      <Layout>
        <div className="mark-employee-attendance-page">
          <div className="mark-attendance-heading">
            Attendance / Employee Attendance
          </div>

          <div className="mark-attendance-no-date">
            <h3>No attendance date selected</h3>
            <p>Please select a date before marking attendance.</p>

            <button
              onClick={() => navigate("/EmployeeAttendance")}
            >
              Select Date
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mark-employee-attendance-page">

        {/* Breadcrumb */}
        {/* <div className="mark-attendance-heading">
          <i className="bi bi-grid-fill"></i>
          <span>Attendance</span>
          <i className="bi bi-chevron-right"></i>
          <strong>Mark Employee Attendance</strong>
        </div> */}
        <PageTitle
  section="Employee"
  title="Mark Employee Attendance"
/>

        {/* Attendance table card */}
        <section className="mark-attendance-card">

          {/* Heading and date */}
          <div className="mark-attendance-title-row">
            <h2>Employees</h2>

            <div className="mark-attendance-date">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) =>
                  navigate(
                    `/mark-employee-attendance?date=${e.target.value}`
                  )
                }
              />

              <span>{formattedDate}</span>
            </div>
          </div>

          {/* Legend */}
          <div className="mark-attendance-legend">
            <span>
              <b className="legend-p">P</b>
              Present
            </span>

            <span>
              <b className="legend-l">L</b>
              Leave
            </span>

            <span>
              <b className="legend-a">A</b>
              Absent
            </span>
          </div>

          {/* Alerts */}
          

          {/* Search */}
          <div className="mark-attendance-search">
            <input
              type="text"
              placeholder="Search employees..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <i className="bi bi-search"></i>
          </div>

          {/* Employee table */}
          <div className="mark-attendance-table-wrapper">
            <table className="mark-attendance-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Employee Name</th>
                  <th>Employee Role</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {loadingEmployees || loadingAttendance ? (
                  <tr>
                    <td colSpan="4" className="mark-attendance-empty">
                      Loading employees and attendance...
                    </td>
                  </tr>
                ) : filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="mark-attendance-empty">
                      No employees found.
                    </td>
                  </tr>
                ) : (
                  paginatedEmployees.map((employee, index) => {
                    const employeeId = employee._id;

                    const selectedStatus =
                      selectedStatuses[employeeId] || "";

                    const savedStatus =
                      getSavedStatus(employeeId);

                    const isSaving =
                      savingEmployee === employeeId;

                    return (
                      <tr key={employeeId}>
                        <td>
                          {employee.employeeId ||
                            (currentPage - 1) * rowsPerPage +
                              index +
                              1}
                        </td>

                        <td>{employee.name || "—"}</td>

                        <td>{employee.role || "—"}</td>

                        <td>
                          <div className="mark-attendance-status-actions">

                            {/* Present */}
                            <button
                              type="button"
                              title="Present"
                              className={`mark-status-btn present ${
                                selectedStatus === "Present"
                                  ? "selected"
                                  : ""
                              }`}
                              onClick={() =>
                                handleStatusChange(
                                  employeeId,
                                  "Present"
                                )
                              }
                            >
                              P
                            </button>

                            {/* Leave */}
                            <button
                              type="button"
                              title="Leave"
                              className={`mark-status-btn leave ${
                                selectedStatus === "Leave"
                                  ? "selected"
                                  : ""
                              }`}
                              onClick={() =>
                                handleStatusChange(
                                  employeeId,
                                  "Leave"
                                )
                              }
                            >
                              L
                            </button>

                            {/* Absent */}
                            <button
                              type="button"
                              title="Absent"
                              className={`mark-status-btn absent ${
                                selectedStatus === "Absent"
                                  ? "selected"
                                  : ""
                              }`}
                              onClick={() =>
                                handleStatusChange(
                                  employeeId,
                                  "Absent"
                                )
                              }
                            >
                              A
                            </button>

                            {/* Save */}
                            <button
                              type="button"
                              className="mark-attendance-save-btn"
                              disabled={
                                !selectedStatus || isSaving
                              }
                              onClick={() =>
                                handleSaveAttendance(employee)
                              }
                            >
                              {isSaving ? "Saving..." : "Save"}
                            </button>

                            {savedStatus && (
                              <span className="mark-attendance-saved">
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

          {/* Pagination */}
          <div className="mark-attendance-pagination">

            <div className="mark-attendance-rows">
              <span>Rows per page:</span>

              <select
                value={rowsPerPage}
                onChange={(e) =>
                  setRowsPerPage(Number(e.target.value))
                }
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={15}>15</option>
              </select>
            </div>

            <span className="mark-attendance-page-info">
              {filteredEmployees.length === 0
                ? "0 of 0"
                : `${(currentPage - 1) * rowsPerPage + 1} - ${Math.min(
                    currentPage * rowsPerPage,
                    filteredEmployees.length
                  )} of ${filteredEmployees.length}`}
            </span>

            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage((previous) => previous - 1)
              }
            >
              <i className="bi bi-chevron-left"></i>
            </button>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() =>
                setCurrentPage((previous) => previous + 1)
              }
            >
              <i className="bi bi-chevron-right"></i>
            </button>

          </div>
        </section>
      </div>
    </Layout>
  );
}

export default MarkEmployeeAttendance;
