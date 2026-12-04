
// import React, { useEffect, useMemo, useState } from "react";
// import Layout from "./components/Layout";
// import PageTitle from "./components/PageTitle";
// import api from "./utils/api";
// import "./ViewStudentMarks.css";

// function ViewStudentMarks() {
//   const [subjectGroups, setSubjectGroups] = useState([]);

//   const [className, setClassName] = useState("");
//   const [section, setSection] = useState("");
//   const [subjectName, setSubjectName] = useState("");
//   const [examName, setExamName] = useState("");

//   const [students, setStudents] = useState([]);
//   const [marks, setMarks] = useState([]);
//   const [maxMarks, setMaxMarks] = useState(0);

//   const [loadingSubjects, setLoadingSubjects] = useState(true);
//   const [loadingMarks, setLoadingMarks] = useState(false);
//   const [error, setError] = useState("");
//   const [searched, setSearched] = useState(false);

//   const examinationTypes = [
//     "Unit Test 1",
//     "Unit Test 2",
//     "Unit Test 3",
//     "Mid-Term Examination",
//     "Annual Examination",
//     "Final Examination",
//     "Quarterly Examination",
//     "Half-Yearly Examination",
//     "Other",
//   ];

//   // Load subjects assigned to the logged-in teacher
//   useEffect(() => {
//     const fetchSubjects = async () => {
//       try {
//         setLoadingSubjects(true);

//         const response = await api.get("/subjects");

//         const data = response.data?.data || [];

//         setSubjectGroups(data);
//       } catch (err) {
//         console.error("Error loading subjects:", err);
//         setError(
//           err.response?.data?.message ||
//           "Unable to load assigned subjects."
//         );
//       } finally {
//         setLoadingSubjects(false);
//       }
//     };

//     fetchSubjects();
//   }, []);

//   // Get unique classes assigned to this teacher
//   const classes = useMemo(() => {
//     return [
//       ...new Set(
//         subjectGroups
//           .map((item) => String(item.className || "").trim())
//           .filter(Boolean)
//       ),
//     ].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
//   }, [subjectGroups]);

//   // Get sections for selected class
//   const sections = useMemo(() => {
//     return [
//       ...new Set(
//         subjectGroups
//           .filter(
//             (item) => String(item.className).trim() === className
//           )
//           .map((item) => String(item.section || "").trim())
//           .filter(Boolean)
//       ),
//     ].sort();
//   }, [subjectGroups, className]);

//   // Get subjects for selected class and section
//   const subjects = useMemo(() => {
//     const selectedGroup = subjectGroups.find(
//       (item) =>
//         String(item.className).trim() === className &&
//         String(item.section || "").trim() === section
//     );

//     return selectedGroup?.subjects || [];
//   }, [subjectGroups, className, section]);

//   const resetResults = () => {
//     setStudents([]);
//     setMarks([]);
//     setMaxMarks(0);
//     setSearched(false);
//     setError("");
//   };

//   const handleClassChange = (value) => {
//     setClassName(value);
//     setSection("");
//     setSubjectName("");
//     resetResults();
//   };

//   const handleSectionChange = (value) => {
//     setSection(value);
//     setSubjectName("");
//     resetResults();
//   };

//   const handleSubjectChange = (value) => {
//     setSubjectName(value);
//     resetResults();
//   };

//   const handleExamChange = (value) => {
//     setExamName(value);
//     resetResults();
//   };

//   // Fetch students and their saved marks
//   const handleViewMarks = async () => {
//     if (!className || !section || !subjectName || !examName.trim()) {
//       setError("Please select all filters before viewing marks.");
//       return;
//     }

//     try {
//       setLoadingMarks(true);
//       setError("");
//       setSearched(false);

//       const studentResponse = await api.get(
//         "/student-marks/students",
//         {
//           params: {
//             className,
//             section,
//             subjectName,
//           },
//         }
//       );

//       const studentData =
//   studentResponse.data?.students ||
//   studentResponse.data?.data ||
//   [];

// const maximum = studentResponse.data?.maxMarks || 0;

//       const marksResponse = await api.get(
//         "/student-marks/teacher",
//         {
//           params: {
//             className,
//             section,
//             subjectName,
//             examName: examName.trim(),
//           },
//         }
//       );

//       const marksData = marksResponse.data?.data || [];

//       setStudents(studentData);
//       setMarks(marksData);
//       setMaxMarks(maximum);
//       setSearched(true);
//     } catch (err) {
//       console.error("Error fetching student marks:", err);

//       setError(
//         err.response?.data?.message ||
//         "Unable to load the marks sheet."
//       );

//       setStudents([]);
//       setMarks([]);
//       setSearched(false);
//     } finally {
//       setLoadingMarks(false);
//     }
//   };

//   // Find marks belonging to a particular student
//   const getStudentMarks = (studentId) => {
//     return marks.find(
//       (record) =>
//         String(record.student?._id || record.student) ===
//         String(studentId)
//     );
//   };

//   // Download the currently displayed marks sheet
//   const downloadMarksSheet = () => {
//     if (students.length === 0) {
//       setError("There are no students in this marks sheet.");
//       return;
//     }

//     const rows = [
//       [
//         "Sl No",
//         "Student ID",
//         "Student Name",
//         "Class",
//         "Section",
//         "Subject",
//         "Examination",
//         "Maximum Marks",
//         "Obtained Marks",
//         "Percentage",
//         "Remarks",
//         "Publication Status",
//       ],
//     ];

//     students.forEach((student, index) => {
//       const fullName = [
//         student.firstName,
//         student.middleName,
//         student.lastName,
//       ]
//         .filter(Boolean)
//         .join(" ");

//       const record = getStudentMarks(student._id);

//       const obtained = record ? record.obtainedMarks : "";
//       const percentage =
//         record && Number(record.maxMarks) > 0
//           ? (
//               (Number(record.obtainedMarks) /
//                 Number(record.maxMarks)) *
//               100
//             ).toFixed(2) + "%"
//           : "";

//       rows.push([
//         index + 1,
//         student.studentId || "",
//         fullName,
//         className,
//         section,
//         subjectName,
//         examName,
//         maxMarks,
//         obtained,
//         percentage,
//         record?.remarks || "",
//         record
//           ? record.isPublished
//             ? "Published"
//             : "Not Published"
//           : "Not Entered",
//       ]);
//     });

//     const csvContent = rows
//       .map((row) =>
//         row
//           .map(
//             (value) =>
//               `"${String(value ?? "").replace(/"/g, '""')}"`
//           )
//           .join(",")
//       )
//       .join("\n");

//     const blob = new Blob(
//       ["\uFEFF" + csvContent],
//       { type: "text/csv;charset=utf-8;" }
//     );

//     const url = URL.createObjectURL(blob);
//     const link = document.createElement("a");

//     link.href = url;
//     link.download =
//       `${className}_${section}_${subjectName}_${examName}_Marks.csv`
//         .replace(/[^a-zA-Z0-9_.-]/g, "_");

//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);

//     URL.revokeObjectURL(url);
//   };

//   const savedCount = students.filter((student) =>
//     getStudentMarks(student._id)
//   ).length;

//   const publishedCount = students.filter((student) => {
//     const record = getStudentMarks(student._id);
//     return record?.isPublished;
//   }).length;

//   return (
//     <Layout>
//       <div className="view-student-marks-page">
//         <PageTitle title="View Student Marks" />

//         <div className="view-marks-filter-card">
//           <h3>Marks Sheet Filters</h3>

//           {loadingSubjects ? (
//             <p>Loading your assigned subjects...</p>
//           ) : (
//             <div className="view-marks-filter-grid">
//               <div className="view-marks-field">
//                 <label>Class</label>
//                 <select
//                   value={className}
//                   onChange={(e) => handleClassChange(e.target.value)}
//                 >
//                   <option value="">Select Class</option>
//                   {classes.map((item) => (
//                     <option key={item} value={item}>
//                       {item}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="view-marks-field">
//                 <label>Section</label>
//                 <select
//                   value={section}
//                   onChange={(e) => handleSectionChange(e.target.value)}
//                   disabled={!className}
//                 >
//                   <option value="">Select Section</option>
//                   {sections.map((item) => (
//                     <option key={item} value={item}>
//                       {item}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="view-marks-field">
//                 <label>Subject</label>
//                 <select
//                   value={subjectName}
//                   onChange={(e) => handleSubjectChange(e.target.value)}
//                   disabled={!section}
//                 >
//                   <option value="">Select Subject</option>
//                   {subjects.map((item) => (
//                     <option
//                       key={item.subjectName}
//                       value={item.subjectName}
//                     >
//                       {item.subjectName}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="view-marks-field">
//                 <label>Examination Type</label>
//                 <select
//                   value={examName}
//                   onChange={(e) => handleExamChange(e.target.value)}
//                 >
//                   <option value="">Select Examination</option>
//                   {examinationTypes.map((item) => (
//                     <option key={item} value={item}>
//                       {item}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="view-marks-search">
//                 <button
//                   type="button"
//                   onClick={handleViewMarks}
//                   disabled={loadingMarks || loadingSubjects}
//                 >
//                   {loadingMarks ? "Loading..." : "View Marks"}
//                 </button>
//               </div>
//             </div>
//           )}

//           {error && <div className="view-marks-error">{error}</div>}
//         </div>

//         {searched && (
//           <div className="view-marks-result-card">
//             <div className="view-marks-result-heading">
//               <div>
//                 <h3>Student Marks Sheet</h3>
//                 <p>
//                   Class {className} - Section {section} | {subjectName} |{" "}
//                   {examName}
//                 </p>
//               </div>

//               <button
//                 type="button"
//                 className="view-marks-download-btn"
//                 onClick={downloadMarksSheet}
//                 disabled={students.length === 0}
//               >
//                 <i className="bi bi-download"></i>
//                 Download Marks Sheet
//               </button>
//             </div>

//             <div className="view-marks-summary">
//               <div>
//                 <span>Total Students</span>
//                 <strong>{students.length}</strong>
//               </div>

//               <div>
//                 <span>Marks Entered</span>
//                 <strong>{savedCount}</strong>
//               </div>

//               <div>
//                 <span>Published</span>
//                 <strong>{publishedCount}</strong>
//               </div>

//               <div>
//                 <span>Maximum Marks</span>
//                 <strong>{maxMarks}</strong>
//               </div>
//             </div>

//             {students.length === 0 ? (
//               <div className="view-marks-empty">
//                 No students found for this class and section.
//               </div>
//             ) : (
//               <div className="view-marks-table-wrapper">
//                 <table className="view-marks-table">
//                   <thead>
//                     <tr>
//                       <th>Sl. No.</th>
//                       <th>Student ID</th>
//                       <th>Student Name</th>
//                       <th>Maximum Marks</th>
//                       <th>Obtained Marks</th>
//                       <th>Percentage</th>
//                       <th>Remarks</th>
//                       <th>Status</th>
//                     </tr>
//                   </thead>

//                   <tbody>
//                     {students.map((student, index) => {
//                       const record = getStudentMarks(student._id);

//                       const percentage =
//                         record && Number(record.maxMarks) > 0
//                           ? (
//                               (Number(record.obtainedMarks) /
//                                 Number(record.maxMarks)) *
//                               100
//                             ).toFixed(2)
//                           : null;

//                       return (
//                         <tr key={student._id}>
//                           <td>{index + 1}</td>
//                           <td>{student.studentId || "-"}</td>
//                           <td>
//                             {[
//                               student.firstName,
//                               student.middleName,
//                               student.lastName,
//                             ]
//                               .filter(Boolean)
//                               .join(" ")}
//                           </td>
//                           <td>{record?.maxMarks ?? maxMarks}</td>
//                           <td>
//                             {record ? record.obtainedMarks : "-"}
//                           </td>
//                           <td>
//                             {percentage !== null
//                               ? `${percentage}%`
//                               : "-"}
//                           </td>
//                           <td>{record?.remarks || "-"}</td>
//                           <td>
//                             {!record ? (
//                               <span className="marks-status-not-entered">
//                                 Not Entered
//                               </span>
//                             ) : record.isPublished ? (
//                               <span className="marks-status-published">
//                                 Published
//                               </span>
//                             ) : (
//                               <span className="marks-status-pending">
//                                 Not Published
//                               </span>
//                             )}
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                 </table>
//               </div>
//             )}
//           </div>
//         )}
//       </div>
//     </Layout>
//   );
// }

// export default ViewStudentMarks;

import React, { useEffect, useMemo, useState } from "react";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import "./ViewStudentMarks.css";
import {
  showError,
  showWarning,
  showSuccess,
} from "./utils/toast";

function ViewStudentMarks() {
  const [subjectGroups, setSubjectGroups] = useState([]);

  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [examName, setExamName] = useState("");

  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState([]);
  const [maxMarks, setMaxMarks] = useState(0);

  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [loadingMarks, setLoadingMarks] = useState(false);
  const [searched, setSearched] = useState(false);

  const examinationTypes = [
    "Unit Test 1",
    "Unit Test 2",
    "Unit Test 3",
    "Mid-Term Examination",
    "Annual Examination",
    "Final Examination",
    "Quarterly Examination",
    "Half-Yearly Examination",
    "Other",
  ];

  // LOAD SUBJECTS ASSIGNED TO LOGGED-IN TEACHER
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        setLoadingSubjects(true);

        const response = await api.get("/subjects");

        const data = response.data?.data || [];

        setSubjectGroups(data);
      } catch (err) {
        console.error("Error loading subjects:", err);

        showError(
          err.response?.data?.message ||
            "Unable to load assigned subjects."
        );
      } finally {
        setLoadingSubjects(false);
      }
    };

    fetchSubjects();
  }, []);

  // GET UNIQUE CLASSES
  const classes = useMemo(() => {
    return [
      ...new Set(
        subjectGroups
          .map((item) => String(item.className || "").trim())
          .filter(Boolean)
      ),
    ].sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true })
    );
  }, [subjectGroups]);

  // GET SECTIONS FOR SELECTED CLASS
  const sections = useMemo(() => {
    return [
      ...new Set(
        subjectGroups
          .filter(
            (item) => String(item.className).trim() === className
          )
          .map((item) => String(item.section || "").trim())
          .filter(Boolean)
      ),
    ].sort();
  }, [subjectGroups, className]);

  // GET SUBJECTS FOR SELECTED CLASS AND SECTION
  const subjects = useMemo(() => {
    const selectedGroup = subjectGroups.find(
      (item) =>
        String(item.className).trim() === className &&
        String(item.section || "").trim() === section
    );

    return selectedGroup?.subjects || [];
  }, [subjectGroups, className, section]);

  // RESET RESULTS
  const resetResults = () => {
    setStudents([]);
    setMarks([]);
    setMaxMarks(0);
    setSearched(false);
  };

  // HANDLE CLASS CHANGE
  const handleClassChange = (value) => {
    setClassName(value);
    setSection("");
    setSubjectName("");
    resetResults();
  };

  // HANDLE SECTION CHANGE
  const handleSectionChange = (value) => {
    setSection(value);
    setSubjectName("");
    resetResults();
  };

  // HANDLE SUBJECT CHANGE
  const handleSubjectChange = (value) => {
    setSubjectName(value);
    resetResults();
  };

  // HANDLE EXAMINATION CHANGE
  const handleExamChange = (value) => {
    setExamName(value);
    resetResults();
  };

  // FETCH STUDENTS AND THEIR SAVED MARKS
  const handleViewMarks = async () => {
    if (!className || !section || !subjectName || !examName.trim()) {
      showWarning("Please select all filters before viewing marks.");
      return;
    }

    try {
      setLoadingMarks(true);
      setSearched(false);

      const studentResponse = await api.get(
        "/student-marks/students",
        {
          params: {
            className,
            section,
            subjectName,
          },
        }
      );

      const studentData =
        studentResponse.data?.students ||
        studentResponse.data?.data ||
        [];

      const maximum = studentResponse.data?.maxMarks || 0;

      const marksResponse = await api.get(
        "/student-marks/teacher",
        {
          params: {
            className,
            section,
            subjectName,
            examName: examName.trim(),
          },
        }
      );

      const marksData = marksResponse.data?.data || [];

      setStudents(studentData);
      setMarks(marksData);
      setMaxMarks(maximum);
      setSearched(true);
    } catch (err) {
      console.error("Error fetching student marks:", err);

      showError(
        err.response?.data?.message ||
          "Unable to load the marks sheet."
      );

      setStudents([]);
      setMarks([]);
      setSearched(false);
    } finally {
      setLoadingMarks(false);
    }
  };

  // FIND MARKS FOR A PARTICULAR STUDENT
  const getStudentMarks = (studentId) => {
    return marks.find(
      (record) =>
        String(record.student?._id || record.student) ===
        String(studentId)
    );
  };

  // DOWNLOAD MARKS SHEET
  const downloadMarksSheet = () => {
    if (students.length === 0) {
      showWarning("There are no students in this marks sheet.");
      return;
    }

    const rows = [
      [
        "Sl No",
        "Student ID",
        "Student Name",
        "Class",
        "Section",
        "Subject",
        "Examination",
        "Maximum Marks",
        "Obtained Marks",
        "Percentage",
        "Remarks",
        "Publication Status",
      ],
    ];

    students.forEach((student, index) => {
      const fullName = [
        student.firstName,
        student.middleName,
        student.lastName,
      ]
        .filter(Boolean)
        .join(" ");

      const record = getStudentMarks(student._id);

      const obtained = record ? record.obtainedMarks : "";

      const percentage =
        record && Number(record.maxMarks) > 0
          ? (
              (Number(record.obtainedMarks) /
                Number(record.maxMarks)) *
              100
            ).toFixed(2) + "%"
          : "";

      rows.push([
        index + 1,
        student.studentId || "",
        fullName,
        className,
        section,
        subjectName,
        examName,
        maxMarks,
        obtained,
        percentage,
        record?.remarks || "",
        record
          ? record.isPublished
            ? "Published"
            : "Not Published"
          : "Not Entered",
      ]);
    });

    const csvContent = rows
      .map((row) =>
        row
          .map(
            (value) =>
              `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download =
      `${className}_${section}_${subjectName}_${examName}_Marks.csv`
        .replace(/[^a-zA-Z0-9_.-]/g, "_");

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    showSuccess("Marks sheet downloaded successfully.");
  };

  // SUMMARY COUNTS
  const savedCount = students.filter((student) =>
    getStudentMarks(student._id)
  ).length;

  const publishedCount = students.filter((student) => {
    const record = getStudentMarks(student._id);
    return record?.isPublished;
  }).length;

  return (
    <Layout>
      <div className="view-student-marks-page">
        <PageTitle title="View Student Marks" />

        <div className="view-marks-filter-card">
          <h3>Marks Sheet Filters</h3>

          {loadingSubjects ? (
            <p>Loading your assigned subjects...</p>
          ) : (
            <div className="view-marks-filter-grid">

              <div className="view-marks-field">
                <label>Class</label>

                <select
                  value={className}
                  onChange={(e) => handleClassChange(e.target.value)}
                >
                  <option value="">Select Class</option>

                  {classes.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="view-marks-field">
                <label>Section</label>

                <select
                  value={section}
                  onChange={(e) => handleSectionChange(e.target.value)}
                  disabled={!className}
                >
                  <option value="">Select Section</option>

                  {sections.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="view-marks-field">
                <label>Subject</label>

                <select
                  value={subjectName}
                  onChange={(e) => handleSubjectChange(e.target.value)}
                  disabled={!section}
                >
                  <option value="">Select Subject</option>

                  {subjects.map((item) => (
                    <option
                      key={item.subjectName}
                      value={item.subjectName}
                    >
                      {item.subjectName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="view-marks-field">
                <label>Examination Type</label>

                <select
                  value={examName}
                  onChange={(e) => handleExamChange(e.target.value)}
                >
                  <option value="">Select Examination</option>

                  {examinationTypes.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="view-marks-search">
                <button
                  type="button"
                  onClick={handleViewMarks}
                  disabled={loadingMarks || loadingSubjects}
                >
                  {loadingMarks ? "Loading..." : "View Marks"}
                </button>
              </div>

            </div>
          )}
        </div>

        {searched && (
          <div className="view-marks-result-card">

            <div className="view-marks-result-heading">
              <div>
                <h3>Student Marks Sheet</h3>

                <p>
                  Class {className} - Section {section} | {subjectName} |{" "}
                  {examName}
                </p>
              </div>

              <button
                type="button"
                className="view-marks-download-btn"
                onClick={downloadMarksSheet}
                disabled={students.length === 0}
              >
                <i className="bi bi-download"></i>
                Download Marks Sheet
              </button>
            </div>

            <div className="view-marks-summary">

              <div>
                <span>Total Students</span>
                <strong>{students.length}</strong>
              </div>

              <div>
                <span>Marks Entered</span>
                <strong>{savedCount}</strong>
              </div>

              <div>
                <span>Published</span>
                <strong>{publishedCount}</strong>
              </div>

              <div>
                <span>Maximum Marks</span>
                <strong>{maxMarks}</strong>
              </div>

            </div>

            {students.length === 0 ? (
              <div className="view-marks-empty">
                No students found for this class and section.
              </div>
            ) : (
              <div className="view-marks-table-wrapper">
                <table className="view-marks-table">
                  <thead>
                    <tr>
                      <th>Sl. No.</th>
                      <th>Student ID</th>
                      <th>Student Name</th>
                      <th>Maximum Marks</th>
                      <th>Obtained Marks</th>
                      <th>Percentage</th>
                      <th>Remarks</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {students.map((student, index) => {
                      const record = getStudentMarks(student._id);

                      const percentage =
                        record && Number(record.maxMarks) > 0
                          ? (
                              (Number(record.obtainedMarks) /
                                Number(record.maxMarks)) *
                              100
                            ).toFixed(2)
                          : null;

                      return (
                        <tr key={student._id}>
                          <td>{index + 1}</td>
                          <td>{student.studentId || "-"}</td>

                          <td>
                            {[
                              student.firstName,
                              student.middleName,
                              student.lastName,
                            ]
                              .filter(Boolean)
                              .join(" ")}
                          </td>

                          <td>{record?.maxMarks ?? maxMarks}</td>

                          <td>
                            {record ? record.obtainedMarks : "-"}
                          </td>

                          <td>
                            {percentage !== null
                              ? `${percentage}%`
                              : "-"}
                          </td>

                          <td>{record?.remarks || "-"}</td>

                          <td>
                            {!record ? (
                              <span className="marks-status-not-entered">
                                Not Entered
                              </span>
                            ) : record.isPublished ? (
                              <span className="marks-status-published">
                                Published
                              </span>
                            ) : (
                              <span className="marks-status-pending">
                                Not Published
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

          </div>
        )}
      </div>
    </Layout>
  );
}

export default ViewStudentMarks;
