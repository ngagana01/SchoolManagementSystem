// import React, { useEffect, useState } from "react";
// import api from "./utils/api";
// import { useParams } from "react-router-dom";
// import Layout from "./components/Layout";
// import "./ViewStudent.css";
// import PageTitle from "./components/PageTitle";

// function ViewStudent() {
//   const { id } = useParams();

//   const [student, setStudent] = useState(null);
//   const [loading, setLoading] = useState(true);

//   // Temporary attendance values.
//   // Later these can come from MongoDB.
//   const attendance = {
//     present: 74,
//     absent: 20,
//     leave: 6,
//   };

//   useEffect(() => {
//     const fetchStudent = async () => {
//       try {
//         const res = await api.get(`/students/${id}`);

//         console.log("Student:", res.data);

//         setStudent(res.data.data);
//       } catch (error) {
//         console.log("Error fetching student:", error);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchStudent();
//   }, [id]);

//   const formatDate = (date) => {
//     if (!date) return "-";

//     return new Date(date).toLocaleDateString("en-GB");
//   };

//   if (loading) {
//     return (
//       <Layout>
//         <div className="student-loading">
//           Loading student details...
//         </div>
//       </Layout>
//     );
//   }

//   if (!student) {
//     return (
//       <Layout>
//         <div className="student-loading">
//           Student not found.
//         </div>
//       </Layout>
//     );
//   }

//   const fullName = [
//     student.firstName,
//     student.middleName,
//     student.lastName,
//   ]
//     .filter(Boolean)
//     .join(" ");

//   return (
//     <Layout>
//       <div className="view-student-page">

//         {/* ================= PAGE TITLE ================= */}
//         {/* <div className="student-page-title">
//           <div className="student-page-title-left">
//             <i className="bi bi-grid-1x2-fill"></i>

//             <span>Student</span>

//             <span className="student-title-slash">/</span>

//             <strong>View Student Details</strong>
//           </div>
//         </div> */}

//         <PageTitle
//   section="Student"
//   title="View Student Details"
// />

//         {/* ================= MAIN GRID ================= */}
//         <div className="student-details-layout">

//           {/* ============================================
//               LEFT - STUDENT DETAILS CARD
//           ============================================ */}
//           <div className="student-profile-card">

//             {/* Purple Profile Header */}
//             <div className="student-profile-header"></div>

//             {/* Profile */}
//             <div className="student-profile-summary">

//               <div className="student-avatar-circle">
//                 <i className="bi bi-person-fill"></i>
//               </div>

//               <div className="student-name-area">

//                 <h3>{fullName || "-"}</h3>

//                 <div className="student-tags">
//                   <span className="student-tag">
//                     Student
//                   </span>

//                   <span className="class-tag">
//                     {student.currentClass
//                       ? `${student.currentClass}${
//                           student.section
//                             ? ` ${student.section}`
//                             : ""
//                         }`
//                       : "-"}
//                   </span>

//                   <span className="year-tag">
//                     {student.academicYear || "-"}
//                   </span>
//                 </div>

//               </div>
//             </div>

//             {/* ==========================================
//                 TWO COLUMN INFORMATION
//             ========================================== */}
//             <div className="student-info-grid">

//               {/* LEFT BOX */}
//               <div className="student-info-box">

//                 <InfoRow
//                   label="Admission No"
//                   value={student.studentId}
//                 />

//                 <InfoRow
//                   label="Class"
//                   value={student.currentClass}
//                 />

//                 <InfoRow
//                   label="Section"
//                   value={student.section}
//                 />

//                 <InfoRow
//                   label="DOB"
//                   value={formatDate(student.dob)}
//                 />

//                 <InfoRow
//                   label="Gender"
//                   value={student.gender}
//                 />

//                 <InfoRow
//                   label="Roll No"
//                   value={student.rollNumber}
//                 />

//                 <InfoRow
//                   label="Admission Date"
//                   value={formatDate(
//                     student.admissionDate
//                   )}
//                   noBorder
//                 />

//               </div>

//               {/* RIGHT BOX */}
//               <div className="student-info-box">

//                 <InfoRow
//                   label="State"
//                   value={student.state}
//                 />

//                 <InfoRow
//                   label="City"
//                   value={student.city}
//                 />

//                 <InfoRow
//                   label="Phone No."
//                   value={student.phone}
//                 />

//                 <InfoRow
//                   label="Email"
//                   value={student.email}
//                 />

//                 <InfoRow
//                   label="Father Name"
//                   value={student.fatherName}
//                 />

//                 <InfoRow
//                   label="Parent Contact No."
//                   value={student.parentsContact}
//                 />

//                 <InfoRow
//                   label="Mother Name"
//                   value={student.motherName}
//                   noBorder
//                 />

//               </div>

//             </div>

//             {/* ==========================================
//                 BOTTOM INFORMATION
//             ========================================== */}
//             <div className="student-bottom-grid">

//               <div className="student-info-box small-info-box">

//                 <InfoRow
//                   label="Previous School"
//                   value={student.previousSchool}
//                 />

//                 <InfoRow
//                   label="Academic Year"
//                   value={student.academicYear}
//                 />

//                 <InfoRow
//                   label="Nationality"
//                   value={student.nationality}
//                 />

//                 <InfoRow
//                   label="Blood Group"
//                   value={student.blood}
//                   noBorder
//                 />

//               </div>

//               <div className="student-info-box small-info-box">

//                 <InfoRow
//                   label="Religion"
//                   value={student.religion}
//                 />

//                 <InfoRow
//                   label="Category"
//                   value={student.category}
//                 />

//                 <InfoRow
//                   label="Address"
//                   value={student.address}
//                   noBorder
//                   multiline
//                 />

//               </div>

//             </div>

//           </div>

//           {/* ============================================
//               RIGHT - ATTENDANCE CARD
//           ============================================ */}
//           <div className="attendance-card">

//             <div className="attendance-title">
//               Attendance Report
//             </div>

//             <div className="attendance-period">
//               Jan - Feb 2025
//             </div>

//             <div className="attendance-content">

//               {/* Attendance numbers */}
//               <div className="attendance-stats">

//                 <AttendanceStat
//                   icon="bi-check-lg"
//                   label="Presents"
//                   value={attendance.present}
//                   className="present"
//                 />

//                 <AttendanceStat
//                   icon="bi-x-lg"
//                   label="Absents"
//                   value={attendance.absent}
//                   className="absent"
//                 />

//                 <AttendanceStat
//                   icon="bi-calendar3"
//                   label="Leaves"
//                   value={attendance.leave}
//                   className="leave"
//                 />

//               </div>

//               {/* Pie Chart */}
//               <div className="attendance-chart-area">

//                 <div className="attendance-legend">

//                   <div>
//                     <span className="legend-dot present-dot"></span>
//                     Presents
//                   </div>

//                   <div>
//                     <span className="legend-dot absent-dot"></span>
//                     Absents
//                   </div>

//                   <div>
//                     <span className="legend-dot leave-dot"></span>
//                     Leaves
//                   </div>

//                 </div>

//                 <div
//                   className="attendance-pie"
//                   style={{
//                     "--present": `${attendance.present}%`,
//                     "--absentEnd": `${
//                       attendance.present +
//                       attendance.absent
//                     }%`,
//                   }}
//                 >
//                   <span className="pie-present">
//                     {attendance.present}%
//                   </span>

//                   <span className="pie-absent">
//                     {attendance.absent}%
//                   </span>

//                   <span className="pie-leave">
//                     {attendance.leave}%
//                   </span>
//                 </div>

//               </div>

//             </div>

//           </div>

//         </div>

//       </div>
//     </Layout>
//   );
// }


// /* ========================================
//    REUSABLE INFO ROW
// ======================================== */

// function InfoRow({
//   label,
//   value,
//   noBorder = false,
//   multiline = false,
// }) {
//   return (
//     <div
//       className={`student-info-row ${
//         noBorder ? "no-border" : ""
//       } ${multiline ? "multiline-row" : ""}`}
//     >
//       <span className="info-label">
//         {label} :
//       </span>

//       <span className="info-value">
//         {value || "-"}
//       </span>
//     </div>
//   );
// }


// /* ========================================
//    ATTENDANCE STAT
// ======================================== */

// function AttendanceStat({
//   icon,
//   label,
//   value,
//   className,
// }) {
//   return (
//     <div
//       className={`attendance-stat ${className}`}
//     >
//       <div className="attendance-stat-icon">
//         <i className={`bi ${icon}`}></i>
//       </div>

//       <div>
//         <span>{label}</span>
//         <strong>{value}%</strong>
//       </div>
//     </div>
//   );
// }

// export default ViewStudent;


import React, { useEffect, useState } from "react";
import api from "./utils/api";
import { useParams } from "react-router-dom";
import Layout from "./components/Layout";
import "./ViewStudent.css";
import PageTitle from "./components/PageTitle";
import { showError } from "./utils/toast";

function ViewStudent() {
  const { id } = useParams();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  // Temporary attendance values.
  // Later these can come from MongoDB.
  const attendance = {
    present: 74,
    absent: 20,
    leave: 6,
  };

  // FETCH STUDENT DETAILS
  useEffect(() => {
    const fetchStudent = async () => {
      try {
        setLoading(true);

        const res = await api.get(`/students/${id}`);

        console.log("Student:", res.data);

        setStudent(res.data.data);
      } catch (error) {
        console.error("Error fetching student:", error);

        showError(
          error.response?.data?.message ||
            "Unable to load student details."
        );

        setStudent(null);
      } finally {
        setLoading(false);
      }
    };

    fetchStudent();
  }, [id]);

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "-";
    }

    return parsedDate.toLocaleDateString("en-GB");
  };

  if (loading) {
    return (
      <Layout>
        <div className="student-loading">
          Loading student details...
        </div>
      </Layout>
    );
  }

  if (!student) {
    return (
      <Layout>
        <div className="student-loading">
          Student not found.
        </div>
      </Layout>
    );
  }

  const fullName = [
    student.firstName,
    student.middleName,
    student.lastName,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Layout>
      <div className="view-student-page">

        <PageTitle
          section="Student"
          title="View Student Details"
        />

        {/* MAIN GRID */}
        <div className="student-details-layout">

          {/* LEFT - STUDENT DETAILS CARD */}
          <div className="student-profile-card">

            {/* Purple Profile Header */}
            <div className="student-profile-header"></div>

            {/* Profile */}
            <div className="student-profile-summary">

              <div className="student-avatar-circle">
                <i className="bi bi-person-fill"></i>
              </div>

              <div className="student-name-area">

                <h3>{fullName || "-"}</h3>

                <div className="student-tags">
                  <span className="student-tag">
                    Student
                  </span>

                  <span className="class-tag">
                    {student.currentClass
                      ? `${student.currentClass}${
                          student.section
                            ? ` ${student.section}`
                            : ""
                        }`
                      : "-"}
                  </span>

                  <span className="year-tag">
                    {student.academicYear || "-"}
                  </span>
                </div>

              </div>
            </div>

            {/* TWO COLUMN INFORMATION */}
            <div className="student-info-grid">

              {/* LEFT BOX */}
              <div className="student-info-box">

                <InfoRow
                  label="Admission No"
                  value={student.studentId}
                />

                <InfoRow
                  label="Class"
                  value={student.currentClass}
                />

                <InfoRow
                  label="Section"
                  value={student.section}
                />

                <InfoRow
                  label="DOB"
                  value={formatDate(student.dob)}
                />

                <InfoRow
                  label="Gender"
                  value={student.gender}
                />

                <InfoRow
                  label="Roll No"
                  value={student.rollNumber}
                />

                <InfoRow
                  label="Admission Date"
                  value={formatDate(student.admissionDate)}
                  noBorder
                />

              </div>

              {/* RIGHT BOX */}
              <div className="student-info-box">

                <InfoRow
                  label="State"
                  value={student.state}
                />

                <InfoRow
                  label="City"
                  value={student.city}
                />

                <InfoRow
                  label="Phone No."
                  value={student.phone}
                />

                <InfoRow
                  label="Email"
                  value={student.email}
                />

                <InfoRow
                  label="Father Name"
                  value={student.fatherName}
                />

                <InfoRow
                  label="Parent Contact No."
                  value={student.parentsContact}
                />

                <InfoRow
                  label="Mother Name"
                  value={student.motherName}
                  noBorder
                />

              </div>

            </div>

            {/* BOTTOM INFORMATION */}
            <div className="student-bottom-grid">

              <div className="student-info-box small-info-box">

                <InfoRow
                  label="Previous School"
                  value={student.previousSchool}
                />

                <InfoRow
                  label="Academic Year"
                  value={student.academicYear}
                />

                <InfoRow
                  label="Nationality"
                  value={student.nationality}
                />

                <InfoRow
                  label="Blood Group"
                  value={student.blood}
                  noBorder
                />

              </div>

              <div className="student-info-box small-info-box">

                <InfoRow
                  label="Religion"
                  value={student.religion}
                />

                <InfoRow
                  label="Category"
                  value={student.category}
                />

                <InfoRow
                  label="Address"
                  value={student.address}
                  noBorder
                  multiline
                />

              </div>

            </div>

          </div>

          {/* RIGHT - ATTENDANCE CARD */}
          <div className="attendance-card">

            <div className="attendance-title">
              Attendance Report
            </div>

            <div className="attendance-period">
              Jan - Feb 2025
            </div>

            <div className="attendance-content">

              {/* Attendance numbers */}
              <div className="attendance-stats">

                <AttendanceStat
                  icon="bi-check-lg"
                  label="Presents"
                  value={attendance.present}
                  className="present"
                />

                <AttendanceStat
                  icon="bi-x-lg"
                  label="Absents"
                  value={attendance.absent}
                  className="absent"
                />

                <AttendanceStat
                  icon="bi-calendar3"
                  label="Leaves"
                  value={attendance.leave}
                  className="leave"
                />

              </div>

              {/* Pie Chart */}
              <div className="attendance-chart-area">

                <div className="attendance-legend">

                  <div>
                    <span className="legend-dot present-dot"></span>
                    Presents
                  </div>

                  <div>
                    <span className="legend-dot absent-dot"></span>
                    Absents
                  </div>

                  <div>
                    <span className="legend-dot leave-dot"></span>
                    Leaves
                  </div>

                </div>

                <div
                  className="attendance-pie"
                  style={{
                    "--present": `${attendance.present}%`,
                    "--absentEnd": `${
                      attendance.present + attendance.absent
                    }%`,
                  }}
                >
                  <span className="pie-present">
                    {attendance.present}%
                  </span>

                  <span className="pie-absent">
                    {attendance.absent}%
                  </span>

                  <span className="pie-leave">
                    {attendance.leave}%
                  </span>
                </div>

              </div>

            </div>

          </div>

        </div>

      </div>
    </Layout>
  );
}

/* REUSABLE INFO ROW */
function InfoRow({
  label,
  value,
  noBorder = false,
  multiline = false,
}) {
  return (
    <div
      className={`student-info-row ${
        noBorder ? "no-border" : ""
      } ${multiline ? "multiline-row" : ""}`}
    >
      <span className="info-label">
        {label} :
      </span>

      <span className="info-value">
        {value || "-"}
      </span>
    </div>
  );
}

/* ATTENDANCE STAT */
function AttendanceStat({
  icon,
  label,
  value,
  className,
}) {
  return (
    <div className={`attendance-stat ${className}`}>
      <div className="attendance-stat-icon">
        <i className={`bi ${icon}`}></i>
      </div>

      <div>
        <span>{label}</span>
        <strong>{value}%</strong>
      </div>
    </div>
  );
}

export default ViewStudent;
