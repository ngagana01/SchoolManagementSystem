// import React, { useEffect, useState } from "react";
// import api from "./utils/api";
// import Layout from "./components/Layout";
// import { useNavigate } from "react-router-dom";
// import "./ViewStudentFeesDetails.css";
// import PageTitle from "./components/PageTitle";

// const STUDENTS_API = "http://localhost:5000/api/students";
// const CLASSES_API = "http://localhost:5000/api/classes";

// function ViewStudentFeesDetails() {
//   const navigate = useNavigate();

//   const [students, setStudents] = useState([]);
//   const [classes, setClasses] = useState([]);

//   const [selectedClass, setSelectedClass] = useState("");
//   const [selectedSection, setSelectedSection] = useState("");
//   const [studentName, setStudentName] = useState("");
//   const [search, setSearch] = useState("");

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   // Fetch students and classes from the existing backend APIs.
//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         setLoading(true);
//         setError("");

//         const [studentResponse, classResponse] = await Promise.all([
//           api.get(STUDENTS_API),
//           api.get(CLASSES_API),
//         ]);

//         // Student controller returns { success: true, data: [...] }.
//         const studentData = Array.isArray(studentResponse.data)
//           ? studentResponse.data
//           : studentResponse.data?.data;

//         // Class controller may return an array directly or inside data.
//         const classData = Array.isArray(classResponse.data)
//           ? classResponse.data
//           : Array.isArray(classResponse.data?.data)
//           ? classResponse.data.data
//           : Array.isArray(classResponse.data?.classes)
//           ? classResponse.data.classes
//           : [];

//         setStudents(Array.isArray(studentData) ? studentData : []);
//         setClasses(classData);
//       } catch (err) {
//         console.error("Error fetching student fee details:", err);

//         setError(
//           "Unable to load students or classes. Please check your backend."
//         );
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchData();
//   }, []);

//   // Extract unique class names from the existing class collection.
//   const classNames = [
//     ...new Set(
//       classes
//         .map((item) => String(item.className ?? item.class ?? "").trim())
//         .filter(Boolean)
//     ),
//   ];

//   // Sections available for the selected class.
//   const sections = [
//     ...new Set(
//       classes
//         .filter(
//           (item) =>
//             String(item.className ?? item.class ?? "").trim() === selectedClass
//         )
//         .map((item) => String(item.section ?? "").trim())
//         .filter(Boolean)
//     ),
//   ];

//   // Apply the Class, Section and Name filters.
//   const filteredStudents = students.filter((student) => {
//     const studentClass = String(student.currentClass ?? "").trim();
//     const studentSection = String(student.section ?? "").trim();

//     const fullName = [
//       student.firstName,
//       student.middleName,
//       student.lastName,
//     ]
//       .filter(Boolean)
//       .join(" ");

//     const matchesClass =
//       !selectedClass || studentClass === selectedClass;

//     const matchesSection =
//       !selectedSection || studentSection === selectedSection;

//     const matchesName =
//       !studentName.trim() ||
//       fullName.toLowerCase().includes(studentName.trim().toLowerCase());

//     const searchText = search.trim().toLowerCase();

//     const matchesSearch =
//       !searchText ||
//       [
//         fullName,
//         student.studentId,
//         student.rollNumber,
//         student.currentClass,
//         student.section,
//         student.email,
//         student.phone,
//       ].some((value) =>
//         String(value ?? "").toLowerCase().includes(searchText)
//       );

//     return (
//       matchesClass &&
//       matchesSection &&
//       matchesName &&
//       matchesSearch
//     );
//   });

//   // Reset the section when the selected class changes.
//   const handleClassChange = (e) => {
//     setSelectedClass(e.target.value);
//     setSelectedSection("");
//   };

//   // Open the fee details page for the selected student.
//   const handleViewFeeDetails = (student) => {
//     navigate(`/StudentFeeDetails/${student._id}`);
//   };

//   return (
//     <Layout>
//       <div className="student-fees-page">
//         {/* Page heading */}
//         {/* <div className="student-fees-heading">
//           <i className="bi bi-grid-fill"></i>
//           <span>Fees Details</span>
//         </div> */}
//         <PageTitle
//   section="Student"
//   title="View Student Fees Details"
// />

//         {/* Student filters */}
//         <section className="student-fees-filter-card">
//           <h6>View Student Fees Details</h6>

//           <form
//             onSubmit={(e) => e.preventDefault()}
//             className="student-fees-filter-form"
//           >
//             <div className="student-fees-filter-field">
//               <label htmlFor="filterClass">Class</label>

//               <select
//                 id="filterClass"
//                 className="form-select"
//                 value={selectedClass}
//                 onChange={handleClassChange}
//               >
//                 <option value="">Select Class</option>

//                 {classNames.map((className) => (
//                   <option key={className} value={className}>
//                     {className}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             <div className="student-fees-filter-field">
//               <label htmlFor="filterSection">Section</label>

//               <select
//                 id="filterSection"
//                 className="form-select"
//                 value={selectedSection}
//                 onChange={(e) => setSelectedSection(e.target.value)}
//                 disabled={!selectedClass}
//               >
//                 <option value="">Select Section</option>

//                 {sections.map((section) => (
//                   <option key={section} value={section}>
//                     {section}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             <div className="student-fees-filter-field">
//               <label htmlFor="filterStudentName">Name</label>

//               <input
//                 id="filterStudentName"
//                 type="text"
//                 className="form-control"
//                 placeholder="Enter student name"
//                 value={studentName}
//                 onChange={(e) => setStudentName(e.target.value)}
//               />
//             </div>

//             <div className="student-fees-submit">
//               <button type="submit" className="student-fees-submit-btn">
//                 Submit
//               </button>
//             </div>
//           </form>
//         </section>

//         {/* Student list */}
//         <section className="student-fees-table-card">
//           <div className="student-fees-search">
//             <input
//               type="text"
//               className="form-control"
//               placeholder="Search..."
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//             />

//             <i className="bi bi-search"></i>
//           </div>

//           {error && (
//             <div className="alert alert-danger" role="alert">
//               {error}
//             </div>
//           )}

//           {loading ? (
//             <p className="student-fees-status">Loading students...</p>
//           ) : (
//             <div className="table-responsive">
//               <table className="table student-fees-table">
//                 <thead>
//                   <tr>
//                     <th>Roll No</th>
//                     <th>Name</th>
//                     <th>Class</th>
//                     <th>Section</th>
//                     <th>Email</th>
//                     <th>Contact</th>
//                     <th>View Fee Details</th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {filteredStudents.length === 0 ? (
//                     <tr>
//                       <td colSpan="7" className="text-center py-4">
//                         No students found.
//                       </td>
//                     </tr>
//                   ) : (
//                     filteredStudents.map((student, index) => {
//                       const fullName = [
//                         student.firstName,
//                         student.middleName,
//                         student.lastName,
//                       ]
//                         .filter(Boolean)
//                         .join(" ");

//                       return (
//                         <tr key={student._id}>
//                           <td>{student.rollNumber || index + 1}</td>
//                           <td>{fullName || "—"}</td>
//                           <td>{student.currentClass || "—"}</td>
//                           <td>{student.section || "—"}</td>
//                           <td>{student.email || "—"}</td>
//                           <td>{student.phone || "—"}</td>

//                           <td>
//                             <button
//                               type="button"
//                               className="student-fees-view-btn"
//                               title="View Fee Details"
//                               aria-label={`View fee details for ${fullName}`}
//                               onClick={() =>
//                                 handleViewFeeDetails(student)
//                               }
//                             >
//                               <i className="bi bi-eye"></i>
//                             </button>
//                           </td>
//                         </tr>
//                       );
//                     })
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </section>
//       </div>
//     </Layout>
//   );
// }

// export default ViewStudentFeesDetails;

import React, { useEffect, useState } from "react";
import api from "./utils/api";
import Layout from "./components/Layout";
import { useNavigate } from "react-router-dom";
import "./ViewStudentFeesDetails.css";
import PageTitle from "./components/PageTitle";
import { showError } from "./utils/toast";

const STUDENTS_API = "/students";
const CLASSES_API = "/classes";

function ViewStudentFeesDetails() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);

  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [studentName, setStudentName] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);

  // FETCH STUDENTS AND CLASSES
  const fetchData = async () => {
    try {
      setLoading(true);

      const [studentResponse, classResponse] = await Promise.all([
        api.get(STUDENTS_API),
        api.get(CLASSES_API),
      ]);

      // Student controller response
      const studentData = Array.isArray(studentResponse.data)
        ? studentResponse.data
        : studentResponse.data?.data;

      // Class controller response
      const classData = Array.isArray(classResponse.data)
        ? classResponse.data
        : Array.isArray(classResponse.data?.data)
        ? classResponse.data.data
        : Array.isArray(classResponse.data?.classes)
        ? classResponse.data.classes
        : [];

      setStudents(Array.isArray(studentData) ? studentData : []);
      setClasses(classData);
    } catch (err) {
      console.error("Error fetching student fee details:", err);

      showError(
        err.response?.data?.message ||
          "Unable to load students or classes. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // EXTRACT UNIQUE CLASS NAMES
  const classNames = [
    ...new Set(
      classes
        .map((item) =>
          String(item.className ?? item.class ?? "").trim()
        )
        .filter(Boolean)
    ),
  ];

  // SECTIONS FOR SELECTED CLASS
  const sections = [
    ...new Set(
      classes
        .filter(
          (item) =>
            String(item.className ?? item.class ?? "").trim() ===
            selectedClass
        )
        .map((item) => String(item.section ?? "").trim())
        .filter(Boolean)
    ),
  ];

  // APPLY FILTERS
  const filteredStudents = students.filter((student) => {
    const studentClass = String(student.currentClass ?? "").trim();
    const studentSection = String(student.section ?? "").trim();

    const fullName = [
      student.firstName,
      student.middleName,
      student.lastName,
    ]
      .filter(Boolean)
      .join(" ");

    const matchesClass =
      !selectedClass || studentClass === selectedClass;

    const matchesSection =
      !selectedSection || studentSection === selectedSection;

    const matchesName =
      !studentName.trim() ||
      fullName.toLowerCase().includes(studentName.trim().toLowerCase());

    const searchText = search.trim().toLowerCase();

    const matchesSearch =
      !searchText ||
      [
        fullName,
        student.studentId,
        student.rollNumber,
        student.currentClass,
        student.section,
        student.email,
        student.phone,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(searchText)
      );

    return (
      matchesClass &&
      matchesSection &&
      matchesName &&
      matchesSearch
    );
  });

  // HANDLE CLASS CHANGE
  const handleClassChange = (e) => {
    setSelectedClass(e.target.value);
    setSelectedSection("");
  };

  // OPEN STUDENT FEE DETAILS
  const handleViewFeeDetails = (student) => {
    navigate(`/StudentFeeDetails/${student._id}`);
  };

  return (
    <Layout>
      <div className="student-fees-page">

        <PageTitle
          section="Student"
          title="View Student Fees Details"
        />

        {/* STUDENT FILTERS */}
        <section className="student-fees-filter-card">
          <h6>View Student Fees Details</h6>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="student-fees-filter-form"
          >
            <div className="student-fees-filter-field">
              <label htmlFor="filterClass">Class</label>

              <select
                id="filterClass"
                className="form-select"
                value={selectedClass}
                onChange={handleClassChange}
              >
                <option value="">Select Class</option>

                {classNames.map((className) => (
                  <option key={className} value={className}>
                    {className}
                  </option>
                ))}
              </select>
            </div>

            <div className="student-fees-filter-field">
              <label htmlFor="filterSection">Section</label>

              <select
                id="filterSection"
                className="form-select"
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                disabled={!selectedClass}
              >
                <option value="">Select Section</option>

                {sections.map((section) => (
                  <option key={section} value={section}>
                    {section}
                  </option>
                ))}
              </select>
            </div>

            <div className="student-fees-filter-field">
              <label htmlFor="filterStudentName">Name</label>

              <input
                id="filterStudentName"
                type="text"
                className="form-control"
                placeholder="Enter student name"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
              />
            </div>

            <div className="student-fees-submit">
              <button
                type="submit"
                className="student-fees-submit-btn"
              >
                Submit
              </button>
            </div>
          </form>
        </section>

        {/* STUDENT LIST */}
        <section className="student-fees-table-card">

          <div className="student-fees-search">
            <input
              type="text"
              className="form-control"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <i className="bi bi-search"></i>
          </div>

          <div style={{ marginBottom: "15px" }}>
            <button
              type="button"
              className="student-fees-submit-btn"
              onClick={fetchData}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {loading ? (
            <p className="student-fees-status">
              Loading students...
            </p>
          ) : (
            <div className="table-responsive">
              <table className="table student-fees-table">
                <thead>
                  <tr>
                    <th>Roll No</th>
                    <th>Name</th>
                    <th>Class</th>
                    <th>Section</th>
                    <th>Email</th>
                    <th>Contact</th>
                    <th>View Fee Details</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-4">
                        No students found.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((student, index) => {
                      const fullName = [
                        student.firstName,
                        student.middleName,
                        student.lastName,
                      ]
                        .filter(Boolean)
                        .join(" ");

                      return (
                        <tr key={student._id}>
                          <td>{student.rollNumber || index + 1}</td>
                          <td>{fullName || "—"}</td>
                          <td>{student.currentClass || "—"}</td>
                          <td>{student.section || "—"}</td>
                          <td>{student.email || "—"}</td>
                          <td>{student.phone || "—"}</td>

                          <td>
                            <button
                              type="button"
                              className="student-fees-view-btn"
                              title="View Fee Details"
                              aria-label={`View fee details for ${fullName}`}
                              onClick={() =>
                                handleViewFeeDetails(student)
                              }
                            >
                              <i className="bi bi-eye"></i>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
}

export default ViewStudentFeesDetails;
