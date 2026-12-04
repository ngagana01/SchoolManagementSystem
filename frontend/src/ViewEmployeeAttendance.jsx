
// import React, { useEffect, useMemo, useState } from "react";
// import Layout from "./components/Layout";
// import PageTitle from "./components/PageTitle";
// import api from "./utils/api";
// import "./ViewEmployeeAttendance.css";

// function ViewEmployeeAttendance() {
//   const [attendance, setAttendance] = useState([]);
//   const [fromDate, setFromDate] = useState("");
//   const [toDate, setToDate] = useState("");
//   const [search, setSearch] = useState("");
//   const [activeTab, setActiveTab] = useState("daily");
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   // Fetch all employee attendance records
//   useEffect(() => {
//     const fetchAttendance = async () => {
//       try {
//         setLoading(true);
//         setError("");

//         const response = await api.get("/employee-attendance");

//         setAttendance(
//           Array.isArray(response.data.data) ? response.data.data : []
//         );
//       } catch (err) {
//         console.error("Employee attendance fetch error:", err);
//         setError(
//           err.response?.data?.message ||
//           "Unable to load employee attendance."
//         );
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchAttendance();
//   }, []);

//   // Convert attendance date to YYYY-MM-DD
//   const getDateValue = (date) => {
//     if (!date) return "";
//     return new Date(date).toISOString().slice(0, 10);
//   };

//   // Apply date and search filters
//   const filteredAttendance = useMemo(() => {
//     return attendance.filter((record) => {
//       const recordDate = getDateValue(record.date);

//       const matchesFrom =
//         !fromDate || recordDate >= fromDate;

//       const matchesTo =
//         !toDate || recordDate <= toDate;

//       const employee = record.employee || {};

//       const searchText = [
//         employee.name,
//         employee.employeeId,
//         employee.role,
//         record.status,
//       ]
//         .filter(Boolean)
//         .join(" ")
//         .toLowerCase();

//       const matchesSearch = searchText.includes(
//         search.trim().toLowerCase()
//       );

//       return matchesFrom && matchesTo && matchesSearch;
//     });
//   }, [attendance, fromDate, toDate, search]);

//   // Attendance summary cards
//   const summary = useMemo(() => {
//     const present = filteredAttendance.filter(
//       (item) => item.status === "Present"
//     ).length;

//     const absent = filteredAttendance.filter(
//       (item) => item.status === "Absent"
//     ).length;

//     const leave = filteredAttendance.filter(
//       (item) => item.status === "Leave"
//     ).length;

//     const employees = new Set(
//       filteredAttendance
//         .map((item) => item.employee?._id)
//         .filter(Boolean)
//     );

//     return {
//       totalEmployees: employees.size,
//       totalRecords: filteredAttendance.length,
//       present,
//       absent,
//       leave,
//     };
//   }, [filteredAttendance]);

//   // Group records employee-wise for monthly summary
//   const employeeSummary = useMemo(() => {
//     const grouped = {};

//     filteredAttendance.forEach((record) => {
//       const employee = record.employee;

//       if (!employee?._id) return;

//       if (!grouped[employee._id]) {
//         grouped[employee._id] = {
//           id: employee._id,
//           name: employee.name || "Unknown",
//           employeeId: employee.employeeId || "-",
//           designation: employee.role || "-",
//           present: 0,
//           absent: 0,
//           leave: 0,
//           totalDays: 0,
//         };
//       }

//       const item = grouped[employee._id];

//       if (record.status === "Present") item.present += 1;
//       if (record.status === "Absent") item.absent += 1;
//       if (record.status === "Leave") item.leave += 1;

//       item.totalDays += 1;
//     });

//     return Object.values(grouped).sort((a, b) =>
//       a.name.localeCompare(b.name)
//     );
//   }, [filteredAttendance]);

//   const formatDate = (date) => {
//     if (!date) return "-";

//     return new Date(date).toLocaleDateString("en-GB", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//       timeZone: "UTC",
//     });
//   };

//   const clearFilters = () => {
//     setFromDate("");
//     setToDate("");
//     setSearch("");
//   };

//   return (
//     <Layout>
//       <div className="view-employee-attendance-page">
//         <PageTitle
//           section="Attendance"
//           title="View Employee Attendance"
//         />

//         {/* Summary Cards */}
//         <div className="employee-report-summary">
//           <div className="employee-report-card">
//             <span>Total Employees</span>
//             <h3>{summary.totalEmployees}</h3>
//           </div>

//           <div className="employee-report-card">
//             <span>Total Records</span>
//             <h3>{summary.totalRecords}</h3>
//           </div>

//           <div className="employee-report-card present">
//             <span>Present</span>
//             <h3>{summary.present}</h3>
//           </div>

//           <div className="employee-report-card absent">
//             <span>Absent</span>
//             <h3>{summary.absent}</h3>
//           </div>

//           <div className="employee-report-card leave">
//             <span>Leave</span>
//             <h3>{summary.leave}</h3>
//           </div>
//         </div>

//         {/* Filters */}
//         <div className="employee-report-filter">
//           <div className="employee-report-filter-field">
//             <label htmlFor="employeeFromDate">From Date</label>
//             <input
//               id="employeeFromDate"
//               type="date"
//               value={fromDate}
//               max={toDate || undefined}
//               onChange={(e) => setFromDate(e.target.value)}
//             />
//           </div>

//           <div className="employee-report-filter-field">
//             <label htmlFor="employeeToDate">To Date</label>
//             <input
//               id="employeeToDate"
//               type="date"
//               value={toDate}
//               min={fromDate || undefined}
//               onChange={(e) => setToDate(e.target.value)}
//             />
//           </div>

//           <div className="employee-report-filter-field employee-report-search">
//             <label htmlFor="employeeSearch">Search Employee</label>
//             <input
//               id="employeeSearch"
//               type="text"
//               placeholder="Name, ID or designation..."
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//             />
//           </div>

//           <button
//             type="button"
//             className="employee-report-clear"
//             onClick={clearFilters}
//           >
//             Clear Filters
//           </button>
//         </div>

//         {/* Tabs */}
//         <div className="employee-report-tabs">
//           <button
//             type="button"
//             className={activeTab === "daily" ? "active" : ""}
//             onClick={() => setActiveTab("daily")}
//           >
//             Daily Attendance
//           </button>

//           <button
//             type="button"
//             className={activeTab === "summary" ? "active" : ""}
//             onClick={() => setActiveTab("summary")}
//           >
//             Employee-wise Summary
//           </button>
//         </div>

//         {/* Attendance Tables */}
//         <div className="employee-report-table-card">
//           {loading ? (
//             <p className="employee-report-message">
//               Loading employee attendance...
//             </p>
//           ) : error ? (
//             <p className="employee-report-error">{error}</p>
//           ) : activeTab === "daily" ? (
//             <>
//               <h3 className="employee-report-table-title">
//                 Daily Employee Attendance
//               </h3>

//               <div className="employee-report-table-wrapper">
//                 <table className="employee-report-table">
//                   <thead>
//                     <tr>
//                       <th>Sl. No.</th>
//                       <th>Date</th>
//                       <th>Employee ID</th>
//                       <th>Employee Name</th>
//                       <th>Designation</th>
//                       <th>Status</th>
//                       <th>Remarks</th>
//                     </tr>
//                   </thead>

//                   <tbody>
//                     {filteredAttendance.length > 0 ? (
//                       filteredAttendance.map((record, index) => (
//                         <tr key={record._id}>
//                           <td>{index + 1}</td>
//                           <td>{formatDate(record.date)}</td>
//                           <td>{record.employee?.employeeId || "-"}</td>
//                           <td>{record.employee?.name || "Unknown"}</td>
//                           <td>{record.employee?.role || "-"}</td>
//                           <td>
//                             <span
//                               className={`employee-status-badge ${
//                                 record.status?.toLowerCase()
//                               }`}
//                             >
//                               {record.status}
//                             </span>
//                           </td>
//                           <td>{record.remarks || "-"}</td>
//                         </tr>
//                       ))
//                     ) : (
//                       <tr>
//                         <td colSpan="7" className="employee-report-empty">
//                           No employee attendance records found.
//                         </td>
//                       </tr>
//                     )}
//                   </tbody>
//                 </table>
//               </div>
//             </>
//           ) : (
//             <>
//               <h3 className="employee-report-table-title">
//                 Employee-wise Attendance Summary
//               </h3>

//               <div className="employee-report-table-wrapper">
//                 <table className="employee-report-table">
//                   <thead>
//                     <tr>
//                       <th>Sl. No.</th>
//                       <th>Employee ID</th>
//                       <th>Employee Name</th>
//                       <th>Designation</th>
//                       <th>Present</th>
//                       <th>Absent</th>
//                       <th>Leave</th>
//                       <th>Total Days</th>
//                     </tr>
//                   </thead>

//                   <tbody>
//                     {employeeSummary.length > 0 ? (
//                       employeeSummary.map((employee, index) => (
//                         <tr key={employee.id}>
//                           <td>{index + 1}</td>
//                           <td>{employee.employeeId}</td>
//                           <td>{employee.name}</td>
//                           <td>{employee.designation}</td>
//                           <td>{employee.present}</td>
//                           <td>{employee.absent}</td>
//                           <td>{employee.leave}</td>
//                           <td>{employee.totalDays}</td>
//                         </tr>
//                       ))
//                     ) : (
//                       <tr>
//                         <td colSpan="8" className="employee-report-empty">
//                           No employee summary records found.
//                         </td>
//                       </tr>
//                     )}
//                   </tbody>
//                 </table>
//               </div>
//             </>
//           )}
//         </div>
//       </div>
//     </Layout>
//   );
// }

// export default ViewEmployeeAttendance;

import React, { useEffect, useMemo, useState } from "react";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import "./ViewEmployeeAttendance.css";
import {
  showError,
} from "./utils/toast";

function ViewEmployeeAttendance() {
  const [attendance, setAttendance] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("daily");
  const [loading, setLoading] = useState(true);

  // Fetch all employee attendance records
  const fetchAttendance = async () => {
    try {
      setLoading(true);

      const response = await api.get("/employee-attendance");

      setAttendance(
        Array.isArray(response.data.data)
          ? response.data.data
          : []
      );
    } catch (err) {
      console.error("Employee attendance fetch error:", err);

      showError(
        err.response?.data?.message ||
          "Unable to load employee attendance."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  // Convert attendance date to YYYY-MM-DD
  const getDateValue = (date) => {
    if (!date) return "";

    return new Date(date).toISOString().slice(0, 10);
  };

  // Apply date and search filters
  const filteredAttendance = useMemo(() => {
    return attendance.filter((record) => {
      const recordDate = getDateValue(record.date);

      const matchesFrom =
        !fromDate || recordDate >= fromDate;

      const matchesTo =
        !toDate || recordDate <= toDate;

      const employee = record.employee || {};

      const searchText = [
        employee.name,
        employee.employeeId,
        employee.role,
        record.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(
        search.trim().toLowerCase()
      );

      return matchesFrom && matchesTo && matchesSearch;
    });
  }, [attendance, fromDate, toDate, search]);

  // Attendance summary cards
  const summary = useMemo(() => {
    const present = filteredAttendance.filter(
      (item) => item.status === "Present"
    ).length;

    const absent = filteredAttendance.filter(
      (item) => item.status === "Absent"
    ).length;

    const leave = filteredAttendance.filter(
      (item) => item.status === "Leave"
    ).length;

    const employees = new Set(
      filteredAttendance
        .map((item) => item.employee?._id)
        .filter(Boolean)
    );

    return {
      totalEmployees: employees.size,
      totalRecords: filteredAttendance.length,
      present,
      absent,
      leave,
    };
  }, [filteredAttendance]);

  // Group records employee-wise for summary
  const employeeSummary = useMemo(() => {
    const grouped = {};

    filteredAttendance.forEach((record) => {
      const employee = record.employee;

      if (!employee?._id) return;

      if (!grouped[employee._id]) {
        grouped[employee._id] = {
          id: employee._id,
          name: employee.name || "Unknown",
          employeeId: employee.employeeId || "-",
          designation: employee.role || "-",
          present: 0,
          absent: 0,
          leave: 0,
          totalDays: 0,
        };
      }

      const item = grouped[employee._id];

      if (record.status === "Present") item.present += 1;
      if (record.status === "Absent") item.absent += 1;
      if (record.status === "Leave") item.leave += 1;

      item.totalDays += 1;
    });

    return Object.values(grouped).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [filteredAttendance]);

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  const clearFilters = () => {
    setFromDate("");
    setToDate("");
    setSearch("");
  };

  return (
    <Layout>
      <div className="view-employee-attendance-page">

        <PageTitle
          section="Attendance"
          title="View Employee Attendance"
        />

        {/* Summary Cards */}
        <div className="employee-report-summary">
          <div className="employee-report-card">
            <span>Total Employees</span>
            <h3>{summary.totalEmployees}</h3>
          </div>

          <div className="employee-report-card">
            <span>Total Records</span>
            <h3>{summary.totalRecords}</h3>
          </div>

          <div className="employee-report-card present">
            <span>Present</span>
            <h3>{summary.present}</h3>
          </div>

          <div className="employee-report-card absent">
            <span>Absent</span>
            <h3>{summary.absent}</h3>
          </div>

          <div className="employee-report-card leave">
            <span>Leave</span>
            <h3>{summary.leave}</h3>
          </div>
        </div>

        {/* Filters */}
        <div className="employee-report-filter">
          <div className="employee-report-filter-field">
            <label htmlFor="employeeFromDate">
              From Date
            </label>

            <input
              id="employeeFromDate"
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div className="employee-report-filter-field">
            <label htmlFor="employeeToDate">
              To Date
            </label>

            <input
              id="employeeToDate"
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          <div className="employee-report-filter-field employee-report-search">
            <label htmlFor="employeeSearch">
              Search Employee
            </label>

            <input
              id="employeeSearch"
              type="text"
              placeholder="Name, ID or designation..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="employee-report-clear"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>

        {/* Refresh */}
        <button
          type="button"
          className="employee-report-clear"
          onClick={fetchAttendance}
          disabled={loading}
        >
          <i className="bi bi-arrow-clockwise"></i>{" "}
          {loading ? "Loading..." : "Refresh"}
        </button>

        {/* Tabs */}
        <div className="employee-report-tabs">
          <button
            type="button"
            className={activeTab === "daily" ? "active" : ""}
            onClick={() => setActiveTab("daily")}
          >
            Daily Attendance
          </button>

          <button
            type="button"
            className={activeTab === "summary" ? "active" : ""}
            onClick={() => setActiveTab("summary")}
          >
            Employee-wise Summary
          </button>
        </div>

        {/* Attendance Tables */}
        <div className="employee-report-table-card">
          {loading ? (
            <p className="employee-report-message">
              Loading employee attendance...
            </p>
          ) : activeTab === "daily" ? (
            <>
              <h3 className="employee-report-table-title">
                Daily Employee Attendance
              </h3>

              <div className="employee-report-table-wrapper">
                <table className="employee-report-table">
                  <thead>
                    <tr>
                      <th>Sl. No.</th>
                      <th>Date</th>
                      <th>Employee ID</th>
                      <th>Employee Name</th>
                      <th>Designation</th>
                      <th>Status</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredAttendance.length > 0 ? (
                      filteredAttendance.map((record, index) => (
                        <tr key={record._id}>
                          <td>{index + 1}</td>
                          <td>{formatDate(record.date)}</td>
                          <td>
                            {record.employee?.employeeId || "-"}
                          </td>
                          <td>
                            {record.employee?.name || "Unknown"}
                          </td>
                          <td>
                            {record.employee?.role || "-"}
                          </td>

                          <td>
                            <span
                              className={`employee-status-badge ${
                                record.status?.toLowerCase()
                              }`}
                            >
                              {record.status}
                            </span>
                          </td>

                          <td>{record.remarks || "-"}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="7"
                          className="employee-report-empty"
                        >
                          No employee attendance records found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <>
              <h3 className="employee-report-table-title">
                Employee-wise Attendance Summary
              </h3>

              <div className="employee-report-table-wrapper">
                <table className="employee-report-table">
                  <thead>
                    <tr>
                      <th>Sl. No.</th>
                      <th>Employee ID</th>
                      <th>Employee Name</th>
                      <th>Designation</th>
                      <th>Present</th>
                      <th>Absent</th>
                      <th>Leave</th>
                      <th>Total Days</th>
                    </tr>
                  </thead>

                  <tbody>
                    {employeeSummary.length > 0 ? (
                      employeeSummary.map((employee, index) => (
                        <tr key={employee.id}>
                          <td>{index + 1}</td>
                          <td>{employee.employeeId}</td>
                          <td>{employee.name}</td>
                          <td>{employee.designation}</td>
                          <td>{employee.present}</td>
                          <td>{employee.absent}</td>
                          <td>{employee.leave}</td>
                          <td>{employee.totalDays}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="8"
                          className="employee-report-empty"
                        >
                          No employee summary records found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default ViewEmployeeAttendance;
