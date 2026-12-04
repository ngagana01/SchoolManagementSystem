
// import React, { useEffect, useMemo, useState } from "react";
// //import axios from "axios";
// import api from "./utils/api";
// import Layout from "./components/Layout";
// import "./ViewAttendance.css";
// import PageTitle from "./components/PageTitle";

// const STUDENT_API = "http://localhost:5000/api/students";
// const ATTENDANCE_API =
//   "http://localhost:5000/api/student-attendance";

// function ViewAttendance() {
//   const [students, setStudents] = useState([]);
//   const [records, setRecords] = useState([]);

//   const [viewType, setViewType] = useState("Daily");

//   const [fromDate, setFromDate] = useState("");
//   const [toDate, setToDate] = useState("");
//   const [className, setClassName] = useState("");
//   const [section, setSection] = useState("");

//   const [dailySearch, setDailySearch] = useState("");
//   const [monthlySearch, setMonthlySearch] = useState("");

//   const [loading, setLoading] = useState(false);
//   const [loadingStudents, setLoadingStudents] = useState(true);
//   const [error, setError] = useState("");
//   const [hasSearched, setHasSearched] = useState(false);

//   // Load students for class and section dropdowns
//   useEffect(() => {
//     const fetchStudents = async () => {
//       try {
//         const response = await api.get(STUDENT_API);

//         if (response.data?.success) {
//           setStudents(response.data.data || []);
//         } else {
//           setError("Unable to load students.");
//         }
//       } catch (err) {
//         console.error("Fetch students error:", err);
//         setError(
//           err.response?.data?.message ||
//             "Unable to load students."
//         );
//       } finally {
//         setLoadingStudents(false);
//       }
//     };

//     fetchStudents();
//   }, []);

//   const classes = useMemo(() => {
//     return [
//       ...new Set(
//         students
//           .map((student) => student.currentClass)
//           .filter(Boolean)
//       ),
//     ].sort((a, b) =>
//       String(a).localeCompare(String(b), undefined, {
//         numeric: true,
//       })
//     );
//   }, [students]);

//   const sections = useMemo(() => {
//     return [
//       ...new Set(
//         students
//           .filter(
//             (student) =>
//               String(student.currentClass) === String(className)
//           )
//           .map((student) => student.section)
//           .filter(Boolean)
//       ),
//     ].sort();
//   }, [students, className]);

//   const getStudentName = (student) => {
//     if (!student) return "Unknown Student";

//     return [
//       student.firstName,
//       student.middleName,
//       student.lastName,
//     ]
//       .filter(Boolean)
//       .join(" ") || "—";
//   };

//   const formatDate = (value) => {
//     if (!value) return "—";

//     const parts = value.split("-");

//     if (parts.length !== 3) return value;

//     return `${parts[2]}-${parts[1]}-${parts[0]}`;
//   };

//   // Fetch attendance for selected date range and filters
//   const handleSubmit = async (event) => {
//     event.preventDefault();

//     setError("");
//     setRecords([]);
//     setHasSearched(false);

//     if (!fromDate || !toDate) {
//       setError("Please select both From and To dates.");
//       return;
//     }

//     if (fromDate > toDate) {
//       setError("From date cannot be later than To date.");
//       return;
//     }

//     try {
//       setLoading(true);

//       const response = await api.get(
//         `${ATTENDANCE_API}/by-date`,
//         {
//           params: {
//             from: fromDate,
//             to: toDate,
//             ...(className ? { className } : {}),
//             ...(section ? { section } : {}),
//           },
//         }
//       );

//       if (response.data?.success) {
//         setRecords(response.data.data || []);
//         setHasSearched(true);
//       } else {
//         setError(
//           response.data?.message ||
//             "Unable to load attendance records."
//         );
//       }
//     } catch (err) {
//       console.error("Attendance report error:", err);

//       setError(
//         err.response?.data?.message ||
//           "Unable to load attendance report. Check your backend."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Daily report search
//   const dailyRecords = useMemo(() => {
//     const search = dailySearch.toLowerCase().trim();

//     return records.filter((record) => {
//       const student = record.student;
//       const name = getStudentName(student);

//       return (
//         name.toLowerCase().includes(search) ||
//         String(student?.studentId || "")
//           .toLowerCase()
//           .includes(search) ||
//         String(record.className || "")
//           .toLowerCase()
//           .includes(search) ||
//         String(record.section || "")
//           .toLowerCase()
//           .includes(search) ||
//         String(record.status || "")
//           .toLowerCase()
//           .includes(search) ||
//         formatDate(record.date).includes(search)
//       );
//     });
//   }, [records, dailySearch]);

//   // Monthly summary: count each student's attendance records
//   const monthlyRecords = useMemo(() => {
//     const summary = new Map();

//     records.forEach((record) => {
//       const student = record.student;

//       if (!student?._id) return;

//       const id = String(student._id);

//       if (!summary.has(id)) {
//         summary.set(id, {
//           id,
//           name: getStudentName(student),
//           className: record.className,
//           section: record.section,
//           present: 0,
//           absent: 0,
//           leave: 0,
//         });
//       }

//       const item = summary.get(id);

//       if (record.status === "Present") {
//         item.present += 1;
//       } else if (record.status === "Absent") {
//         item.absent += 1;
//       } else if (record.status === "Leave") {
//         item.leave += 1;
//       }
//     });

//     const search = monthlySearch.toLowerCase().trim();

//     return Array.from(summary.values()).filter((item) => {
//       return (
//         item.name.toLowerCase().includes(search) ||
//         String(item.className).toLowerCase().includes(search) ||
//         String(item.section).toLowerCase().includes(search)
//       );
//     });
//   }, [records, monthlySearch]);

//   const resetFilters = () => {
//     setFromDate("");
//     setToDate("");
//     setClassName("");
//     setSection("");
//     setDailySearch("");
//     setMonthlySearch("");
//     setRecords([]);
//     setError("");
//     setHasSearched(false);
//   };

//   return (
//     <Layout>
//       <div className="view-attendance-page">

//         {/* Page heading */}
//         {/* <div className="view-attendance-heading">
//   <i className="bi bi-grid-fill"></i>
//   <span>Attendance</span>
//   <i className="bi bi-chevron-right"></i>
//   <strong>View Attendance</strong>
// </div> */}
// <PageTitle
//   section="Attendance"
//   title="View Attendance"
// />
//         {/* Filter card */}
//         <section className="view-attendance-filter-card">

//           <div className="attendance-view-tabs">
//             <button
//               type="button"
//               className={viewType === "Daily" ? "active" : ""}
//               onClick={() => setViewType("Daily")}
//             >
//               DAILY
//             </button>

//             <button
//               type="button"
//               className={viewType === "Monthly" ? "active" : ""}
//               onClick={() => setViewType("Monthly")}
//             >
//               Monthly
//             </button>
//           </div>

//           <form
//             className="view-attendance-filter-form"
//             onSubmit={handleSubmit}
//           >
//             <div className="view-attendance-field">
//               <label htmlFor="fromDate">From</label>
//               <input
//                 id="fromDate"
//                 type="date"
//                 value={fromDate}
//                 onChange={(e) => setFromDate(e.target.value)}
//                 required
//               />
//             </div>

//             <div className="view-attendance-field">
//               <label htmlFor="toDate">To</label>
//               <input
//                 id="toDate"
//                 type="date"
//                 value={toDate}
//                 min={fromDate || undefined}
//                 onChange={(e) => setToDate(e.target.value)}
//                 required
//               />
//             </div>

//             <div className="view-attendance-field">
//               <label htmlFor="reportSection">Section</label>
//               <select
//                 id="reportSection"
//                 value={section}
//                 onChange={(e) => setSection(e.target.value)}
//                 disabled={!className}
//               >
//                 <option value="">All Sections</option>
//                 {sections.map((item) => (
//                   <option key={item} value={item}>
//                     {item}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             <div className="view-attendance-field">
//               <label htmlFor="reportClass">Class</label>
//               <select
//                 id="reportClass"
//                 value={className}
//                 onChange={(e) => {
//                   setClassName(e.target.value);
//                   setSection("");
//                 }}
//                 disabled={loadingStudents}
//               >
//                 <option value="">
//                   {loadingStudents ? "Loading..." : "All Classes"}
//                 </option>
//                 {classes.map((item) => (
//                   <option key={item} value={item}>
//                     {item}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             <div className="view-attendance-filter-buttons">
//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="view-attendance-submit"
//               >
//                 {loading ? "Loading..." : "Submit"}
//               </button>

//               <button
//                 type="button"
//                 className="view-attendance-reset"
//                 onClick={resetFilters}
//               >
//                 Reset
//               </button>
//             </div>
//           </form>
//         </section>

//         {error && (
//           <div className="view-attendance-error">
//             {error}
//           </div>
//         )}

//         {/* Daily Attendance */}
//         {viewType === "Daily" && (
//           <section className="attendance-report-section">
//             <h3>Daily Attendance</h3>

//             <div className="attendance-report-search">
//               <input
//                 type="text"
//                 placeholder="Search..."
//                 value={dailySearch}
//                 onChange={(e) => setDailySearch(e.target.value)}
//               />
//               <i className="bi bi-search"></i>
//             </div>

//             <div className="attendance-report-table-wrapper">
//               <table className="attendance-report-table">
//                 <thead>
//                   <tr>
//                     <th>Date</th>
//                     <th>Student Name</th>
//                     <th>Class</th>
//                     <th>Section</th>
//                     <th>Status</th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {!hasSearched ? (
//                     <tr>
//                       <td colSpan="5" className="attendance-report-empty">
//                         Select filters and click Submit to view attendance.
//                       </td>
//                     </tr>
//                   ) : loading ? (
//                     <tr>
//                       <td colSpan="5" className="attendance-report-empty">
//                         Loading attendance...
//                       </td>
//                     </tr>
//                   ) : dailyRecords.length === 0 ? (
//                     <tr>
//                       <td colSpan="5" className="attendance-report-empty">
//                         No attendance records found.
//                       </td>
//                     </tr>
//                   ) : (
//                     dailyRecords.map((record) => (
//                       <tr key={record._id}>
//                         <td>{formatDate(record.date)}</td>
//                         <td>{getStudentName(record.student)}</td>
//                         <td>{record.className}</td>
//                         <td>{record.section}</td>
//                         <td>
//                           <span
//                             className={`attendance-report-status status-${String(
//                               record.status
//                             ).toLowerCase()}`}
//                           >
//                             {record.status}
//                           </span>
//                         </td>
//                       </tr>
//                     ))
//                   )}
//                 </tbody>
//               </table>
//             </div>

//             <div className="attendance-report-count">
//               Total Records: {dailyRecords.length}
//             </div>
//           </section>
//         )}

//         {/* Monthly Attendance */}
//         {viewType === "Monthly" && (
//           <section className="attendance-report-section monthly-report-section">
//             <h3>Monthly Attendance</h3>

//             <div className="attendance-report-search">
//               <input
//                 type="text"
//                 placeholder="Search..."
//                 value={monthlySearch}
//                 onChange={(e) => setMonthlySearch(e.target.value)}
//               />
//               <i className="bi bi-search"></i>
//             </div>

//             <div className="attendance-report-table-wrapper">
//               <table className="attendance-report-table monthly-report-table">
//                 <thead>
//                   <tr>
//                     <th>Student Name</th>
//                     <th>Class</th>
//                     <th>Section</th>
//                     <th>Present</th>
//                     <th>Absent</th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {!hasSearched ? (
//                     <tr>
//                       <td colSpan="5" className="attendance-report-empty">
//                         Select a date range and click Submit to view the summary.
//                       </td>
//                     </tr>
//                   ) : loading ? (
//                     <tr>
//                       <td colSpan="5" className="attendance-report-empty">
//                         Loading attendance...
//                       </td>
//                     </tr>
//                   ) : monthlyRecords.length === 0 ? (
//                     <tr>
//                       <td colSpan="5" className="attendance-report-empty">
//                         No attendance records found.
//                       </td>
//                     </tr>
//                   ) : (
//                     monthlyRecords.map((item) => (
//                       <tr key={item.id}>
//                         <td>{item.name}</td>
//                         <td>{item.className}</td>
//                         <td>{item.section}</td>
//                         <td>{item.present}</td>
//                         <td>{item.absent}</td>
//                       </tr>
//                     ))
//                   )}
//                 </tbody>
//               </table>
//             </div>

//             <div className="attendance-report-count">
//               Total Students: {monthlyRecords.length}
//             </div>
//           </section>
//         )}
//       </div>
//     </Layout>
//   );
// }

// export default ViewAttendance;

import React, { useEffect, useMemo, useState } from "react";
import api from "./utils/api";
import Layout from "./components/Layout";
import "./ViewAttendance.css";
import PageTitle from "./components/PageTitle";
import {
  showError,
  showWarning,
} from "./utils/toast";

const STUDENT_API = "http://localhost:5000/api/students";
const ATTENDANCE_API =
  "http://localhost:5000/api/student-attendance";

function ViewAttendance() {
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState([]);

  const [viewType, setViewType] = useState("Daily");

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");

  const [dailySearch, setDailySearch] = useState("");
  const [monthlySearch, setMonthlySearch] = useState("");

  const [loading, setLoading] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [hasSearched, setHasSearched] = useState(false);

  // Load students for class and section dropdowns
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await api.get(STUDENT_API);

        if (response.data?.success) {
          setStudents(response.data.data || []);
        } else {
          showError(
            response.data?.message || "Unable to load students."
          );
        }
      } catch (err) {
        console.error("Fetch students error:", err);

        showError(
          err.response?.data?.message ||
            "Unable to load students."
        );
      } finally {
        setLoadingStudents(false);
      }
    };

    fetchStudents();
  }, []);

  const classes = useMemo(() => {
    return [
      ...new Set(
        students
          .map((student) => student.currentClass)
          .filter(Boolean)
      ),
    ].sort((a, b) =>
      String(a).localeCompare(String(b), undefined, {
        numeric: true,
      })
    );
  }, [students]);

  const sections = useMemo(() => {
    return [
      ...new Set(
        students
          .filter(
            (student) =>
              String(student.currentClass) === String(className)
          )
          .map((student) => student.section)
          .filter(Boolean)
      ),
    ].sort();
  }, [students, className]);

  const getStudentName = (student) => {
    if (!student) return "Unknown Student";

    return [
      student.firstName,
      student.middleName,
      student.lastName,
    ]
      .filter(Boolean)
      .join(" ") || "—";
  };

  const formatDate = (value) => {
    if (!value) return "—";

    const parts = value.split("-");

    if (parts.length !== 3) return value;

    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  };

  // Fetch attendance for selected date range and filters
  const handleSubmit = async (event) => {
    event.preventDefault();

    setRecords([]);
    setHasSearched(false);

    if (!fromDate || !toDate) {
      showWarning("Please select both From and To dates.");
      return;
    }

    if (fromDate > toDate) {
      showWarning("From date cannot be later than To date.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.get(
        `${ATTENDANCE_API}/by-date`,
        {
          params: {
            from: fromDate,
            to: toDate,
            ...(className ? { className } : {}),
            ...(section ? { section } : {}),
          },
        }
      );

      if (response.data?.success) {
        setRecords(response.data.data || []);
        setHasSearched(true);
      } else {
        showError(
          response.data?.message ||
            "Unable to load attendance records."
        );
      }
    } catch (err) {
      console.error("Attendance report error:", err);

      showError(
        err.response?.data?.message ||
          "Unable to load attendance report. Check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  // Daily report search
  const dailyRecords = useMemo(() => {
    const search = dailySearch.toLowerCase().trim();

    return records.filter((record) => {
      const student = record.student;
      const name = getStudentName(student);

      return (
        name.toLowerCase().includes(search) ||
        String(student?.studentId || "")
          .toLowerCase()
          .includes(search) ||
        String(record.className || "")
          .toLowerCase()
          .includes(search) ||
        String(record.section || "")
          .toLowerCase()
          .includes(search) ||
        String(record.status || "")
          .toLowerCase()
          .includes(search) ||
        formatDate(record.date).includes(search)
      );
    });
  }, [records, dailySearch]);

  // Monthly summary: count each student's attendance records
  const monthlyRecords = useMemo(() => {
    const summary = new Map();

    records.forEach((record) => {
      const student = record.student;

      if (!student?._id) return;

      const id = String(student._id);

      if (!summary.has(id)) {
        summary.set(id, {
          id,
          name: getStudentName(student),
          className: record.className,
          section: record.section,
          present: 0,
          absent: 0,
          leave: 0,
        });
      }

      const item = summary.get(id);

      if (record.status === "Present") {
        item.present += 1;
      } else if (record.status === "Absent") {
        item.absent += 1;
      } else if (record.status === "Leave") {
        item.leave += 1;
      }
    });

    const search = monthlySearch.toLowerCase().trim();

    return Array.from(summary.values()).filter((item) => {
      return (
        item.name.toLowerCase().includes(search) ||
        String(item.className).toLowerCase().includes(search) ||
        String(item.section).toLowerCase().includes(search)
      );
    });
  }, [records, monthlySearch]);

  const resetFilters = () => {
    setFromDate("");
    setToDate("");
    setClassName("");
    setSection("");
    setDailySearch("");
    setMonthlySearch("");
    setRecords([]);
    setHasSearched(false);
  };

  return (
    <Layout>
      <div className="view-attendance-page">

        <PageTitle
          section="Attendance"
          title="View Attendance"
        />

        {/* Filter card */}
        <section className="view-attendance-filter-card">

          <div className="attendance-view-tabs">
            <button
              type="button"
              className={viewType === "Daily" ? "active" : ""}
              onClick={() => setViewType("Daily")}
            >
              DAILY
            </button>

            <button
              type="button"
              className={viewType === "Monthly" ? "active" : ""}
              onClick={() => setViewType("Monthly")}
            >
              Monthly
            </button>
          </div>

          <form
            className="view-attendance-filter-form"
            onSubmit={handleSubmit}
          >
            <div className="view-attendance-field">
              <label htmlFor="fromDate">From</label>
              <input
                id="fromDate"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                required
              />
            </div>

            <div className="view-attendance-field">
              <label htmlFor="toDate">To</label>
              <input
                id="toDate"
                type="date"
                value={toDate}
                min={fromDate || undefined}
                onChange={(e) => setToDate(e.target.value)}
                required
              />
            </div>

            <div className="view-attendance-field">
              <label htmlFor="reportSection">Section</label>
              <select
                id="reportSection"
                value={section}
                onChange={(e) => setSection(e.target.value)}
                disabled={!className}
              >
                <option value="">All Sections</option>

                {sections.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="view-attendance-field">
              <label htmlFor="reportClass">Class</label>
              <select
                id="reportClass"
                value={className}
                onChange={(e) => {
                  setClassName(e.target.value);
                  setSection("");
                }}
                disabled={loadingStudents}
              >
                <option value="">
                  {loadingStudents ? "Loading..." : "All Classes"}
                </option>

                {classes.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="view-attendance-filter-buttons">
              <button
                type="submit"
                disabled={loading}
                className="view-attendance-submit"
              >
                {loading ? "Loading..." : "Submit"}
              </button>

              <button
                type="button"
                className="view-attendance-reset"
                onClick={resetFilters}
              >
                Reset
              </button>
            </div>
          </form>
        </section>

        {/* Daily Attendance */}
        {viewType === "Daily" && (
          <section className="attendance-report-section">
            <h3>Daily Attendance</h3>

            <div className="attendance-report-search">
              <input
                type="text"
                placeholder="Search..."
                value={dailySearch}
                onChange={(e) => setDailySearch(e.target.value)}
              />

              <i className="bi bi-search"></i>
            </div>

            <div className="attendance-report-table-wrapper">
              <table className="attendance-report-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Student Name</th>
                    <th>Class</th>
                    <th>Section</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {!hasSearched ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="attendance-report-empty"
                      >
                        Select filters and click Submit to view attendance.
                      </td>
                    </tr>
                  ) : loading ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="attendance-report-empty"
                      >
                        Loading attendance...
                      </td>
                    </tr>
                  ) : dailyRecords.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="attendance-report-empty"
                      >
                        No attendance records found.
                      </td>
                    </tr>
                  ) : (
                    dailyRecords.map((record) => (
                      <tr key={record._id}>
                        <td>{formatDate(record.date)}</td>
                        <td>{getStudentName(record.student)}</td>
                        <td>{record.className}</td>
                        <td>{record.section}</td>
                        <td>
                          <span
                            className={`attendance-report-status status-${String(
                              record.status
                            ).toLowerCase()}`}
                          >
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="attendance-report-count">
              Total Records: {dailyRecords.length}
            </div>
          </section>
        )}

        {/* Monthly Attendance */}
        {viewType === "Monthly" && (
          <section className="attendance-report-section monthly-report-section">
            <h3>Monthly Attendance</h3>

            <div className="attendance-report-search">
              <input
                type="text"
                placeholder="Search..."
                value={monthlySearch}
                onChange={(e) => setMonthlySearch(e.target.value)}
              />

              <i className="bi bi-search"></i>
            </div>

            <div className="attendance-report-table-wrapper">
              <table className="attendance-report-table monthly-report-table">
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Class</th>
                    <th>Section</th>
                    <th>Present</th>
                    <th>Absent</th>
                  </tr>
                </thead>

                <tbody>
                  {!hasSearched ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="attendance-report-empty"
                      >
                        Select a date range and click Submit to view the summary.
                      </td>
                    </tr>
                  ) : loading ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="attendance-report-empty"
                      >
                        Loading attendance...
                      </td>
                    </tr>
                  ) : monthlyRecords.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="attendance-report-empty"
                      >
                        No attendance records found.
                      </td>
                    </tr>
                  ) : (
                    monthlyRecords.map((item) => (
                      <tr key={item.id}>
                        <td>{item.name}</td>
                        <td>{item.className}</td>
                        <td>{item.section}</td>
                        <td>{item.present}</td>
                        <td>{item.absent}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="attendance-report-count">
              Total Students: {monthlyRecords.length}
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
}

export default ViewAttendance;
