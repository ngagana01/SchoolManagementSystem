import React, { useEffect, useState } from "react";

import Layout from "./components/Layout";
import "./JobLetter.css";
import api from "./utils/api";
import PageTitle from "./components/PageTitle";
import { showError } from "./utils/toast";
//const API_URL = "http://localhost:5000/api/employees";
const SERVER_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

function JobLetter() {
  const [employees, setEmployees] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [employee, setEmployee] = useState(null);

  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [loadingEmployee, setLoadingEmployee] = useState(false);
  const [error, setError] = useState("");

  // Fetch all employees for the dropdown
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setLoadingEmployees(true);
        setError("");
        //showError("unable to load employees"); // Clear any previous error messages

        const response = await api.get("/employees");

        if (response.data?.success) {
          setEmployees(response.data.data || []);
        } else {
          setError("Unable to load employees.");
        }
      } catch (err) {
        console.error("Error fetching employees:", err);

        const errorMessage =
  err.response?.data?.message ||
  "Unable to load employees. Please check your backend.";

setError(errorMessage);
showError(errorMessage);
      } finally {
        setLoadingEmployees(false);
      }
    };

    fetchEmployees();
  }, []);

  // Fetch the selected employee
  useEffect(() => {
    if (!selectedId) {
      setEmployee(null);
      setLoadingEmployee(false);
      return;
    }

    let cancelled = false;

    const fetchEmployee = async () => {
      try {
        setLoadingEmployee(true);
        setError("");

        const response = await api.get(
          `/employees/${selectedId}`
        );

        if (cancelled) return;

        if (response.data?.success && response.data.data) {
          setEmployee(response.data.data);
        } else {
          setEmployee(null);
setError("Employee details not found.");
showError("Employee details not found.");
        }
      } catch (err) {
        if (cancelled) return;

        console.error("Error fetching selected employee:", err);

        setEmployee(null);

        const errorMessage =
  err.response?.data?.message ||
  "Unable to load employee details.";

setError(errorMessage);
showError(errorMessage);
      } finally {
        if (!cancelled) {
          setLoadingEmployee(false);
        }
      }
    };

    fetchEmployee();

    return () => {
      cancelled = true;
    };
  }, [selectedId]);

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

  const formatSalary = (salary) => {
    if (salary === null || salary === undefined || salary === "") {
      return "—";
    }

    const amount = Number(salary);

    if (!Number.isFinite(amount)) {
      return "—";
    }

    return `₹${amount.toLocaleString("en-IN")}`;
  };

  const photoUrl = employee?.employeePhoto
    ? employee.employeePhoto.startsWith("http")
      ? employee.employeePhoto
      : `${SERVER_URL}${
          employee.employeePhoto.startsWith("/") ? "" : "/"
        }${employee.employeePhoto}`
    : "";

  const handlePrint = () => {
    if (employee) {
      window.print();
    }
  };

  return (
    <Layout>
      <div className="job-letter-page">
        {/* Page heading */}
        {/* <div className="job-letter-title">
          <i className="bi bi-grid-fill"></i>
          <span>Employee</span>
          <i className="bi bi-chevron-right"></i>
          <strong>Job Letter</strong>
        </div> */}
        <PageTitle
  section="Employee"
  title="Job Letter"
/>

        {/* Employee selection */}
        <div className="job-letter-selection no-print">
          <label htmlFor="employeeSelect">
            Select Employee
          </label>

          <select
            id="employeeSelect"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            disabled={loadingEmployees}
          >
            <option value="">
              {loadingEmployees
                ? "Loading employees..."
                : "Select an employee"}
            </option>

            {employees.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name} — {item.employeeId}
              </option>
            ))}
          </select>
        </div>

        {/* Loading employee */}
        {loadingEmployee && (
          <p className="job-letter-message">
            Loading employee details...
          </p>
        )}

        {/* Errors */}
        

        {/* Empty state */}
        {!loadingEmployees &&
          !loadingEmployee &&
          !error &&
          !employee && (
            <div className="job-letter-empty">
              <i className="bi bi-person-badge"></i>
              <p>
                Select an employee above to view their job letter.
              </p>
            </div>
          )}

        {/* Employee job letter */}
        {employee && !loadingEmployee && (
          <div className="job-letter-content">
            <section className="job-letter-card">
              <div className="job-letter-banner"></div>

              <div className="job-letter-profile">
                <div className="job-letter-avatar">
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={employee.name || "Employee"}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <i className="bi bi-person-fill"></i>
                  )}
                </div>

                <h2>{employee.name || "Employee Name"}</h2>

                <span className="job-letter-role">
                  {employee.role || "Employee"}
                </span>
              </div>

              <div className="job-letter-details">
                <div className="job-letter-row">
                  <span>Registration No :</span>
                  <strong>{employee.employeeId || "—"}</strong>
                </div>

                <div className="job-letter-row">
                  <span>Employee Role :</span>
                  <strong>{employee.role || "—"}</strong>
                </div>

                <div className="job-letter-row">
                  <span>Monthly Salary :</span>
                  <strong>
                    {formatSalary(employee.monthlySalary)}
                  </strong>
                </div>

                <div className="job-letter-row">
                  <span>Contact :</span>
                  <strong>{employee.contact || "—"}</strong>
                </div>

                <div className="job-letter-row">
                  <span>Joining Date :</span>
                  <strong>
                    {formatDate(employee.dateOfJoining)}
                  </strong>
                </div>

                <div className="job-letter-row">
                  <span>Email :</span>
                  <strong>{employee.email || "—"}</strong>
                </div>
              </div>

              <div className="job-letter-actions no-print">
                <button
                  type="button"
                  className="job-letter-print-button"
                  onClick={handlePrint}
                >
                  <i className="bi bi-printer-fill"></i>
                  Print Job Letter
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    </Layout>
  );
}

export default JobLetter;