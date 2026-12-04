


// import React, { useEffect, useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import Layout from "./components/Layout";
// import api from "./utils/api";
// import "./ViewClass.css";
// import PageTitle from "./components/PageTitle";

// function ClassCard({ item, onDelete }) {
//   const navigate = useNavigate();

//   return (
//     <div className="class-card">

//       {/* TOP */}
//       <div className="class-card-top">
//         <span className="class-tag">
//           {item.className}
//         </span>

//         <span className="section-tag">
//           {item.section}
//         </span>
//       </div>

//       {/* CENTER */}
//       <div className="class-card-content">

//         {/* Boys */}
//         <div className="gender-stat">
//           <div
//             className="progress-circle"
//             style={{
//               "--percentage": `${item.boysPercentage || 0}%`,
//             }}
//           >
//             {item.boysPercentage || 0}%
//           </div>

//           <small>
//             • {item.boys || 0} (boys)
//           </small>
//         </div>

//         {/* Girls */}
//         <div className="gender-stat">
//           <div
//             className="progress-circle girls-circle"
//             style={{
//               "--percentage": `${item.girlsPercentage || 0}%`,
//             }}
//           >
//             {item.girlsPercentage || 0}%
//           </div>

//           <small>
//             • {item.girls || 0} (girls)
//           </small>
//         </div>

//         {/* Total */}
//         <div className="student-total">
//           <small>No. of Students</small>
//           <strong>{item.totalStudents || 0}</strong>
//         </div>

//       </div>

//       {/* FOOTER */}
//       <div className="class-card-footer">

//         <div className="class-details">
//           <span>
//             <i className="bi bi-mortarboard-fill me-2"></i>
//             {item.className}
//           </span>

//           <span>
//             <i className="bi bi-people-fill me-2"></i>
//             Section {item.section}
//           </span>
//         </div>

//         <div className="class-actions">

//           {/* EDIT BUTTON */}
//           <button
//             type="button"
//             className="btn btn-sm edit-btn"
//             onClick={() =>
//               navigate(`/EditClass/${item._id}`)
//             }
//           >
//             Edit
//           </button>

//           {/* DELETE BUTTON */}
//           <button
//             type="button"
//             className="btn btn-sm delete-btn"
//             onClick={() => onDelete(item._id)}
//           >
//             Delete
//           </button>

//         </div>

//       </div>
//     </div>
//   );
// }

// function ViewAllClass() {
//   const [classes, setClasses] = useState([]);
//   const [loading, setLoading] = useState(true);

//   // Fetch classes
//   const fetchClasses = async () => {
//     try {
//       const response = await api.get("/classes");

//       setClasses(
//         Array.isArray(response.data.data)
//           ? response.data.data
//           : Array.isArray(response.data)
//           ? response.data
//           : []
//       );

//     } catch (error) {
//       console.error(
//         "Error fetching classes:",
//         error.response?.data || error.message
//       );

//       alert(
//         error.response?.data?.message ||
//         "Unable to fetch classes."
//       );

//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchClasses();
//   }, []);

//   // Delete class
//   const handleDelete = async (id) => {
//     const confirmDelete = window.confirm(
//       "Are you sure you want to delete this class?"
//     );

//     if (!confirmDelete) return;

//     try {
//       await api.delete(`/class/${id}`);

//       setClasses((previous) =>
//         previous.filter((item) => item._id !== id)
//       );

//       alert("Class deleted successfully!");

//     } catch (error) {
//       console.error(
//         "Error deleting class:",
//         error.response?.data || error.message
//       );

//       alert(
//         error.response?.data?.message ||
//         "Unable to delete class."
//       );
//     }
//   };

//   return (
//     <Layout>

//       <div className="class-content">

//         {/* PAGE TITLE */}
//         <PageTitle
//           section="Student"
//           title="View Student Details"
//         />

//         {/* ADD BUTTON */}
//         <div className="add-btn-wrapper">
//           <Link
//             to="/AddNewClass"
//             className="btn add-new-btn"
//           >
//             <i className="bi bi-plus-lg me-2"></i>
//             Add New
//           </Link>
//         </div>

//         {/* CLASS CARDS */}
//         <div className="class-container">

//           {loading ? (
//             <p className="text-center">
//               Loading classes...
//             </p>
//           ) : classes.length === 0 ? (
//             <p className="text-center">
//               No classes found.
//             </p>
//           ) : (
//             <div className="row g-4">

//               {classes.map((item) => (
//                 <div
//                   className="col-lg-4 col-md-6"
//                   key={item._id}
//                 >
//                   <ClassCard
//                     item={item}
//                     onDelete={handleDelete}
//                   />
//                 </div>
//               ))}

//             </div>
//           )}

//         </div>

//       </div>

//     </Layout>
//   );
// }

// export default ViewAllClass;

import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Layout from "./components/Layout";
import api from "./utils/api";
import "./ViewClass.css";
import PageTitle from "./components/PageTitle";

import {
  showSuccess,
  showError,
} from "./utils/toast";

// ========================================
// CLASS CARD COMPONENT
// ========================================

function ClassCard({ item, onDelete }) {
  const navigate = useNavigate();

  return (
    <div className="class-card">

      {/* TOP */}
      <div className="class-card-top">

        <span className="class-tag">
          {item.className}
        </span>

        <span className="section-tag">
          {item.section}
        </span>

      </div>

      {/* CENTER */}
      <div className="class-card-content">

        {/* Boys */}
        <div className="gender-stat">

          <div
            className="progress-circle"
            style={{
              "--percentage": `${item.boysPercentage || 0}%`,
            }}
          >
            {item.boysPercentage || 0}%
          </div>

          <small>
            • {item.boys || 0} (boys)
          </small>

        </div>

        {/* Girls */}
        <div className="gender-stat">

          <div
            className="progress-circle girls-circle"
            style={{
              "--percentage": `${item.girlsPercentage || 0}%`,
            }}
          >
            {item.girlsPercentage || 0}%
          </div>

          <small>
            • {item.girls || 0} (girls)
          </small>

        </div>

        {/* Total */}
        <div className="student-total">

          <small>No. of Students</small>

          <strong>
            {item.totalStudents || 0}
          </strong>

        </div>

      </div>

      {/* FOOTER */}
      <div className="class-card-footer">

        <div className="class-details">

          <span>
            <i className="bi bi-mortarboard-fill me-2"></i>
            {item.className}
          </span>

          <span>
            <i className="bi bi-people-fill me-2"></i>
            Section {item.section}
          </span>

        </div>

        <div className="class-actions">

          {/* EDIT BUTTON */}
          <button
            type="button"
            className="btn btn-sm edit-btn"
            onClick={() =>
              navigate(`/EditClass/${item._id}`)
            }
          >
            Edit
          </button>

          {/* DELETE BUTTON */}
          <button
            type="button"
            className="btn btn-sm delete-btn"
            onClick={() => onDelete(item._id)}
          >
            Delete
          </button>

        </div>

      </div>

    </div>
  );
}

// ========================================
// VIEW ALL CLASS COMPONENT
// ========================================

function ViewAllClass() {

  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  // ========================================
  // FETCH CLASSES
  // ========================================

  const fetchClasses = async () => {
    try {
      setLoading(true);

      const response = await api.get("/classes");

      setClasses(
        Array.isArray(response.data.data)
          ? response.data.data
          : Array.isArray(response.data)
          ? response.data
          : []
      );

    } catch (error) {
      console.error(
        "Error fetching classes:",
        error.response?.data || error.message
      );

      showError(
        error.response?.data?.message ||
        "Unable to fetch classes."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  // ========================================
  // DELETE CLASS
  // ========================================

  const handleDelete = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this class?"
    );

    if (!confirmDelete) return;

    try {

      await api.delete(`/class/${id}`);

      setClasses((previous) =>
        previous.filter((item) => item._id !== id)
      );

      showSuccess("Class deleted successfully!");

    } catch (error) {

      console.error(
        "Error deleting class:",
        error.response?.data || error.message
      );

      showError(
        error.response?.data?.message ||
        "Unable to delete class."
      );

    }
  };

  // ========================================
  // REFRESH CLASSES
  // ========================================

  const handleRefresh = () => {
    fetchClasses();
  };

  // ========================================
  // JSX
  // ========================================

  return (
    <Layout>

      <div className="class-content">

        {/* PAGE TITLE */}
        <PageTitle
          section="Student"
          title="View Student Details"
        />

        {/* ADD BUTTON */}
        <div className="add-btn-wrapper">

          <Link
            to="/AddNewClass"
            className="btn add-new-btn"
          >
            <i className="bi bi-plus-lg me-2"></i>
            Add New
          </Link>

        </div>

        {/* REFRESH BUTTON */}
        {!loading && (
          <div className="mb-3">
            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={handleRefresh}
            >
              <i className="bi bi-arrow-clockwise me-2"></i>
              Refresh Classes
            </button>
          </div>
        )}

        {/* CLASS CARDS */}
        <div className="class-container">

          {loading ? (

            <p className="text-center">
              Loading classes...
            </p>

          ) : classes.length === 0 ? (

            <p className="text-center">
              No classes found.
            </p>

          ) : (

            <div className="row g-4">

              {classes.map((item) => (

                <div
                  className="col-lg-4 col-md-6"
                  key={item._id}
                >

                  <ClassCard
                    item={item}
                    onDelete={handleDelete}
                  />

                </div>

              ))}

            </div>

          )}

        </div>

      </div>

    </Layout>
  );
}

export default ViewAllClass;
