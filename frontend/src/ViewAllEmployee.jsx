
// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import Layout from "./components/Layout";
// import "./ViewAllEmployee.css";
// import PageTitle from "./components/PageTitle";
// import api from "./utils/api";

// function ViewAllEmployee() {
//   const navigate = useNavigate();

//   const [employees, setEmployees] = useState([]);
//   const [search, setSearch] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   // Employee login account states
//   const [selectedEmployee, setSelectedEmployee] = useState(null);
//   const [password, setPassword] = useState("");
//   const [accountLoading, setAccountLoading] = useState(false);
//   const [accountError, setAccountError] = useState("");

//   // Employee activation/deactivation states
//   const [showInactive, setShowInactive] = useState(false);
//   const [statusLoading, setStatusLoading] = useState("");

//   // Get logged-in user
//   let loggedInUser = {};

//   try {
//     loggedInUser = JSON.parse(localStorage.getItem("user") || "{}");
//   } catch (error) {
//     console.error("Unable to read logged-in user:", error);
//   }

//   const userRole = String(loggedInUser.role || "").toLowerCase();

//   const isAdmin = userRole === "admin";
//   const isPrincipal = userRole === "principal";

//   const canViewEmployees = isAdmin || isPrincipal;

//   // Check whether an employee designation can have a login
//   const canCreateEmployeeLogin = (employee) => {
//     const designation = String(employee.role || "")
//       .trim()
//       .toLowerCase();

//     return ["teacher", "librarian", "principal", "accountant"].includes(
//       designation
//     );
//   };

//   // Fetch employees
//   const fetchEmployees = async () => {
//     try {
//       setError("");
//       setLoading(true);

//       const response = await api.get("/employees", {
//         params: {
//           includeInactive: isAdmin && showInactive,
//         },
//       });

//       const employeeData = Array.isArray(response.data.data)
//         ? response.data.data
//         : Array.isArray(response.data)
//         ? response.data
//         : [];

//       setEmployees(employeeData);
//     } catch (error) {
//       console.error(
//         "Error fetching employees:",
//         error.response?.data || error.message
//       );

//       setError(
//         error.response?.data?.message || "Unable to fetch employees."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Fetch employees when page loads or filter changes
//   useEffect(() => {
//     if (canViewEmployees) {
//       fetchEmployees();
//     } else {
//       setLoading(false);
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [canViewEmployees, showInactive]);

//   // Search employees
//   const filteredEmployees = employees.filter((employee) => {
//     const fullName =
//       employee.name ||
//       [
//         employee.firstName,
//         employee.middleName,
//         employee.lastName,
//       ]
//         .filter(Boolean)
//         .join(" ");

//     const searchText = search.toLowerCase();

//     return (
//       fullName.toLowerCase().includes(searchText) ||
//       String(employee.email || "").toLowerCase().includes(searchText) ||
//       String(employee.employeeId || "").toLowerCase().includes(searchText) ||
//       String(employee.role || "").toLowerCase().includes(searchText)
//     );
//   });

//   // Deactivate or reactivate employee
//   const handleEmployeeStatus = async (employee) => {
//     if (!isAdmin) {
//       alert("You do not have permission to change employee status.");
//       return;
//     }

//     const isCurrentlyActive = employee.isActive !== false;

//     const action = isCurrentlyActive ? "deactivate" : "reactivate";

//     const employeeName =
//       employee.name ||
//       [
//         employee.firstName,
//         employee.middleName,
//         employee.lastName,
//       ]
//         .filter(Boolean)
//         .join(" ") ||
//       "this employee";

//     const confirmed = window.confirm(
//       `Are you sure you want to ${action} ${employeeName}?`
//     );

//     if (!confirmed) return;

//     try {
//       setStatusLoading(employee._id);

//       const endpoint = isCurrentlyActive ? "deactivate" : "reactivate";

//       const response = await api.patch(
//         `/employees/${employee._id}/${endpoint}`
//       );

//       alert(
//         response.data.message ||
//           `Employee ${action}d successfully.`
//       );

//       await fetchEmployees();
//     } catch (error) {
//       console.error(
//         "Employee status update error:",
//         error.response?.data || error.message
//       );

//       alert(
//         error.response?.data?.message ||
//           `Unable to ${action} employee.`
//       );
//     } finally {
//       setStatusLoading("");
//     }
//   };

//   // Open create-login modal
//   const handleCreateLogin = (employee) => {
//     setSelectedEmployee(employee);
//     setPassword("");
//     setAccountError("");
//   };

//   // Close create-login modal
//   const closeLoginModal = () => {
//     setSelectedEmployee(null);
//     setPassword("");
//     setAccountError("");
//   };

//   // Create employee login account
//   const handleCreateAccount = async (e) => {
//     e.preventDefault();

//     if (!selectedEmployee) return;

//     if (selectedEmployee.isActive === false) {
//       setAccountError(
//         "Login account creation is unavailable for inactive employees."
//       );
//       return;
//     }

//     if (!password || password.length < 6) {
//       setAccountError("Password must contain at least 6 characters.");
//       return;
//     }

//     try {
//       setAccountLoading(true);
//       setAccountError("");

//       const response = await api.post(
//         `/employees/${selectedEmployee._id}/create-login`,
//         { password }
//       );

//       alert(
//         response.data.message ||
//           "Login account created successfully."
//       );

//       closeLoginModal();
//       await fetchEmployees();
//     } catch (error) {
//       console.error(
//         "Create employee login error:",
//         error.response?.data || error.message
//       );

//       setAccountError(
//         error.response?.data?.message ||
//           "Unable to create login account."
//       );
//     } finally {
//       setAccountLoading(false);
//     }
//   };

//   // Permission check
//   if (!canViewEmployees) {
//     return (
//       <Layout>
//         <div className="container-fluid">
//           <PageTitle title="Employees" />
//           <div className="alert alert-danger mt-3">
//             You do not have permission to view employee details.
//           </div>
//         </div>
//       </Layout>
//     );
//   }

//   return (
//     <Layout>
//       <div className="container-fluid employee-page">

//         {/* Page title */}
//         <PageTitle title="View All Employees" />

//         {/* Add employee and inactive filter */}
//         {isAdmin && (
//           <div className="employee-add-row">
//             <button
//               type="button"
//               className="employee-add-btn"
//               onClick={() => navigate("/AddEmployee")}
//             >
//               ⊞ Add New
//             </button>

//             <button
//               type="button"
//               className="btn btn-outline-primary ms-2"
//               onClick={() => setShowInactive((previous) => !previous)}
//             >
//               {showInactive
//                 ? "View Active Employees"
//                 : "View Inactive Employees"}
//             </button>
//           </div>
//         )}

//         {/* Search */}
//         <div className="employee-search-box">
//           <input
//             type="text"
//             className="form-control"
//             placeholder="Search by employee name, ID, email or designation..."
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//           />
//         </div>

//         {/* Loading */}
//         {loading && (
//           <div className="text-center mt-4">
//             <div className="spinner-border text-primary" role="status">
//               <span className="visually-hidden">Loading...</span>
//             </div>
//             <p className="mt-2">Loading employees...</p>
//           </div>
//         )}

//         {/* Error */}
//         {!loading && error && (
//           <div className="alert alert-danger mt-3">
//             {error}
//           </div>
//         )}

//         {/* Employee cards */}
//         {!loading && !error && (
//           <>
//             {filteredEmployees.length === 0 ? (
//               <div className="alert alert-info mt-3">
//                 No employees found.
//               </div>
//             ) : (
//               <div className="row mt-3">
//                 {filteredEmployees.map((employee) => {
//                   const id = employee._id;

//                   const fullName =
//                     employee.name ||
//                     [
//                       employee.firstName,
//                       employee.middleName,
//                       employee.lastName,
//                     ]
//                       .filter(Boolean)
//                       .join(" ") ||
//                     "Employee";

//                   const isActive = employee.isActive !== false;

//                   return (
//                     <div
//                       className="col-xl-3 col-lg-4 col-md-6 col-sm-12 mb-4"
//                       key={id}
//                     >
//                       <div className="employee-card h-100">

//                         {/* Employee photo */}
//                         <div className="employee-card-image">
//                           {employee.employeePhoto ? (
//                             <img
//                               src={
//                                 employee.employeePhoto.startsWith("http")
//                                   ? employee.employeePhoto
//                                   : `http://localhost:5000${employee.employeePhoto}`
//                               }
//                               alt={fullName}
//                             />
//                           ) : (
//                             <div className="employee-no-image">
//                               <span>
//                                 {fullName.charAt(0).toUpperCase()}
//                               </span>
//                             </div>
//                           )}
//                         </div>

//                         {/* Employee information */}
//                         <div className="employee-card-body">

//                           <span className="employee-role">
//                             {employee.role || "Employee"}
//                           </span>

//                           <div className="mt-2">
//                             <span
//                               className={`badge ${
//                                 isActive
//                                   ? "bg-success"
//                                   : "bg-danger"
//                               }`}
//                             >
//                               {isActive ? "Active" : "Inactive"}
//                             </span>
//                           </div>

//                           <h5 className="employee-name mt-2">
//                             {fullName}
//                           </h5>

//                           <p className="employee-id">
//                             ID: {employee.employeeId || "-"}
//                           </p>

//                           <p className="employee-email">
//                             {employee.email || "No email available"}
//                           </p>

//                           <p className="employee-contact">
//                             {employee.contact || "No contact available"}
//                           </p>

//                           {/* View and Edit */}
//                           <div className="employee-card-actions">
//                             <button
//                               type="button"
//                               className="btn btn-primary btn-sm"
//                               onClick={() =>
//                                 navigate(`/EmployeeDetails/${id}`)
//                               }
//                             >
//                               View
//                             </button>

//                             {isAdmin && (
//                               <button
//                                 type="button"
//                                 className="btn btn-info btn-sm"
//                                 onClick={() =>
//                                   navigate(`/EditEmployee/${id}`)
//                                 }
//                               >
//                                 Edit
//                               </button>
//                             )}

//                             {/* Activate / Deactivate */}
//                             {isAdmin && (
//                               <button
//                                 type="button"
//                                 className={
//                                   isActive
//                                     ? "btn btn-warning btn-sm"
//                                     : "btn btn-success btn-sm"
//                                 }
//                                 onClick={() =>
//                                   handleEmployeeStatus(employee)
//                                 }
//                                 disabled={statusLoading === id}
//                               >
//                                 {statusLoading === id
//                                   ? "Please wait..."
//                                   : isActive
//                                   ? "Deactivate"
//                                   : "Reactivate"}
//                               </button>
//                             )}
//                           </div>

//                           {/* Login account action */}
//                           {isAdmin && (
//                             <div className="employee-account-action mt-3">

//                               {!isActive ? (
//                                 <span className="text-muted">
//                                   Account creation unavailable
//                                 </span>
//                               ) : employee.user ? (
//                                 <span className="employee-account-created">
//                                   ✓ Account Created
//                                 </span>
//                               ) : canCreateEmployeeLogin(employee) ? (
//                                 <button
//                                   type="button"
//                                   className="btn btn-outline-primary btn-sm"
//                                   onClick={() =>
//                                     handleCreateLogin(employee)
//                                   }
//                                 >
//                                   + Create Login
//                                 </button>
//                               ) : (
//                                 <span className="text-muted">
//                                   Login not available
//                                 </span>
//                               )}

//                             </div>
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>
//             )}
//           </>
//         )}

//         {/* Create Login Modal */}
//         {selectedEmployee && (
//           <div
//             className="employee-modal-overlay"
//             onClick={closeLoginModal}
//           >
//             <div
//               className="employee-modal"
//               onClick={(e) => e.stopPropagation()}
//             >
//               <div className="employee-modal-header">
//                 <h5>Create Employee Login</h5>

//                 <button
//                   type="button"
//                   className="btn-close"
//                   onClick={closeLoginModal}
//                   aria-label="Close"
//                 ></button>
//               </div>

//               <form onSubmit={handleCreateAccount}>
//                 <div className="employee-modal-body">

//                   <p>
//                     Create a login account for{" "}
//                     <strong>
//                       {selectedEmployee.name ||
//                         [
//                           selectedEmployee.firstName,
//                           selectedEmployee.middleName,
//                           selectedEmployee.lastName,
//                         ]
//                           .filter(Boolean)
//                           .join(" ")}
//                     </strong>
//                   </p>

//                   <p>
//                     Designation:{" "}
//                     <strong>{selectedEmployee.role}</strong>
//                   </p>

//                   <p>
//                     Email:{" "}
//                     <strong>{selectedEmployee.email || "-"}</strong>
//                   </p>

//                   <label className="form-label">
//                     Login Password
//                   </label>

//                   <input
//                     type="password"
//                     className="form-control"
//                     placeholder="Enter password (minimum 6 characters)"
//                     value={password}
//                     onChange={(e) => setPassword(e.target.value)}
//                     minLength={6}
//                     required
//                   />

//                   {accountError && (
//                     <div className="alert alert-danger mt-3 mb-0">
//                       {accountError}
//                     </div>
//                   )}
//                 </div>

//                 <div className="employee-modal-footer">
//                   <button
//                     type="button"
//                     className="btn btn-secondary"
//                     onClick={closeLoginModal}
//                     disabled={accountLoading}
//                   >
//                     Cancel
//                   </button>

//                   <button
//                     type="submit"
//                     className="btn btn-primary"
//                     disabled={accountLoading}
//                   >
//                     {accountLoading
//                       ? "Creating..."
//                       : "Create Account"}
//                   </button>
//                 </div>
//               </form>
//             </div>
//           </div>
//         )}

//       </div>
//     </Layout>
//   );
// }

// export default ViewAllEmployee;

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "./components/Layout";
import "./ViewAllEmployee.css";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";

import {
  showSuccess,
  showError,
  showWarning,
} from "./utils/toast";

function ViewAllEmployee() {
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Employee login account states
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [password, setPassword] = useState("");
  const [accountLoading, setAccountLoading] = useState(false);

  // Employee activation/deactivation states
  const [showInactive, setShowInactive] = useState(false);
  const [statusLoading, setStatusLoading] = useState("");

  // Get logged-in user
  let loggedInUser = {};

  try {
    loggedInUser = JSON.parse(
      localStorage.getItem("user") || "{}"
    );
  } catch (error) {
    console.error(
      "Unable to read logged-in user:",
      error
    );
  }

  const userRole = String(
    loggedInUser.role || ""
  ).toLowerCase();

  const isAdmin = userRole === "admin";
  const isPrincipal = userRole === "principal";

  const canViewEmployees = isAdmin || isPrincipal;

  // ========================================
  // CHECK EMPLOYEE LOGIN ELIGIBILITY
  // ========================================

  const canCreateEmployeeLogin = (employee) => {
    const designation = String(employee.role || "")
      .trim()
      .toLowerCase();

    return [
      "teacher",
      "librarian",
      "principal",
      "accountant",
    ].includes(designation);
  };

  // ========================================
  // FETCH EMPLOYEES
  // ========================================

  const fetchEmployees = async () => {
    try {
      setLoading(true);

      const response = await api.get("/employees", {
        params: {
          includeInactive: isAdmin && showInactive,
        },
      });

      const employeeData = Array.isArray(response.data.data)
        ? response.data.data
        : Array.isArray(response.data)
        ? response.data
        : [];

      setEmployees(employeeData);

    } catch (error) {
      console.error(
        "Error fetching employees:",
        error.response?.data || error.message
      );

      showError(
        error.response?.data?.message ||
        "Unable to fetch employees."
      );

    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // LOAD EMPLOYEES
  // ========================================

  useEffect(() => {
    if (canViewEmployees) {
      fetchEmployees();
    } else {
      setLoading(false);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canViewEmployees, showInactive]);

  // ========================================
  // SEARCH EMPLOYEES
  // ========================================

  const filteredEmployees = employees.filter((employee) => {
    const fullName =
      employee.name ||
      [
        employee.firstName,
        employee.middleName,
        employee.lastName,
      ]
        .filter(Boolean)
        .join(" ");

    const searchText = search.toLowerCase();

    return (
      fullName.toLowerCase().includes(searchText) ||
      String(employee.email || "")
        .toLowerCase()
        .includes(searchText) ||
      String(employee.employeeId || "")
        .toLowerCase()
        .includes(searchText) ||
      String(employee.role || "")
        .toLowerCase()
        .includes(searchText)
    );
  });

  // ========================================
  // ACTIVATE / DEACTIVATE EMPLOYEE
  // ========================================

  const handleEmployeeStatus = async (employee) => {
    if (!isAdmin) {
      showWarning(
        "You do not have permission to change employee status."
      );
      return;
    }

    const isCurrentlyActive = employee.isActive !== false;

    const action = isCurrentlyActive
      ? "deactivate"
      : "reactivate";

    const employeeName =
      employee.name ||
      [
        employee.firstName,
        employee.middleName,
        employee.lastName,
      ]
        .filter(Boolean)
        .join(" ") ||
      "this employee";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${employeeName}?`
    );

    if (!confirmed) return;

    try {
      setStatusLoading(employee._id);

      const endpoint = isCurrentlyActive
        ? "deactivate"
        : "reactivate";

      const response = await api.patch(
        `/employees/${employee._id}/${endpoint}`
      );

      showSuccess(
        response.data.message ||
        `Employee ${action}d successfully.`
      );

      await fetchEmployees();

    } catch (error) {
      console.error(
        "Employee status update error:",
        error.response?.data || error.message
      );

      showError(
        error.response?.data?.message ||
        `Unable to ${action} employee.`
      );

    } finally {
      setStatusLoading("");
    }
  };

  // ========================================
  // OPEN CREATE LOGIN MODAL
  // ========================================

  const handleCreateLogin = (employee) => {
    setSelectedEmployee(employee);
    setPassword("");
  };

  // ========================================
  // CLOSE CREATE LOGIN MODAL
  // ========================================

  const closeLoginModal = () => {
    setSelectedEmployee(null);
    setPassword("");
  };

  // ========================================
  // CREATE EMPLOYEE LOGIN ACCOUNT
  // ========================================

  const handleCreateAccount = async (e) => {
    e.preventDefault();

    if (!selectedEmployee) return;

    if (selectedEmployee.isActive === false) {
      showWarning(
        "Login account creation is unavailable for inactive employees."
      );
      return;
    }

    if (!password || password.length < 6) {
      showWarning(
        "Password must contain at least 6 characters."
      );
      return;
    }

    try {
      setAccountLoading(true);

      const response = await api.post(
        `/auth/employees/${selectedEmployee._id}/account`,
        { password }
      );

      showSuccess(
        response.data.message ||
        "Login account created successfully."
      );

      closeLoginModal();

      await fetchEmployees();

    } catch (error) {
      console.error(
        "Create employee login error:",
        error.response?.data || error.message
      );

      showError(
        error.response?.data?.message ||
        "Unable to create login account."
      );

    } finally {
      setAccountLoading(false);
    }
  };

  // ========================================
  // PERMISSION CHECK
  // ========================================

  if (!canViewEmployees) {
    return (
      <Layout>
        <div className="container-fluid">

          <PageTitle title="Employees" />

          <div className="alert alert-danger mt-3">
            You do not have permission to view employee details.
          </div>

        </div>
      </Layout>
    );
  }

  // ========================================
  // MAIN JSX
  // ========================================

  return (
    <Layout>

      <div className="container-fluid employee-page">

        {/* PAGE TITLE */}
        <PageTitle title="View All Employees" />

        {/* ADD EMPLOYEE AND INACTIVE FILTER */}
        {isAdmin && (
          <div className="employee-add-row">

            <button
              type="button"
              className="employee-add-btn"
              onClick={() => navigate("/AddEmployee")}
            >
              ⊞ Add New
            </button>

            <button
              type="button"
              className="btn btn-outline-primary ms-2"
              onClick={() =>
                setShowInactive((previous) => !previous)
              }
            >
              {showInactive
                ? "View Active Employees"
                : "View Inactive Employees"}
            </button>

          </div>
        )}

        {/* SEARCH */}
        <div className="employee-search-box">

          <input
            type="text"
            className="form-control"
            placeholder="Search by employee name, ID, email or designation..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>

        {/* REFRESH EMPLOYEES */}
        {!loading && (
          <div className="mt-3">

            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={fetchEmployees}
            >
              <i className="bi bi-arrow-clockwise me-2"></i>
              Refresh Employees
            </button>

          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="text-center mt-4">

            <div
              className="spinner-border text-primary"
              role="status"
            >
              <span className="visually-hidden">
                Loading...
              </span>
            </div>

            <p className="mt-2">
              Loading employees...
            </p>

          </div>
        )}

        {/* EMPLOYEE CARDS */}
        {!loading && (
          <>
            {filteredEmployees.length === 0 ? (

              <div className="alert alert-info mt-3">
                No employees found.
              </div>

            ) : (

              <div className="row mt-3">

                {filteredEmployees.map((employee) => {
                  const id = employee._id;

                  const fullName =
                    employee.name ||
                    [
                      employee.firstName,
                      employee.middleName,
                      employee.lastName,
                    ]
                      .filter(Boolean)
                      .join(" ") ||
                    "Employee";

                  const isActive = employee.isActive !== false;

                  return (
                    <div
                      className="col-xl-3 col-lg-4 col-md-6 col-sm-12 mb-4"
                      key={id}
                    >

                      <div className="employee-card h-100">

                        {/* EMPLOYEE PHOTO */}
                        <div className="employee-card-image">

                          {employee.employeePhoto ? (

                            <img
                              src={
                                employee.employeePhoto.startsWith("http")
                                  ? employee.employeePhoto
                                  : `http://localhost:5000${employee.employeePhoto}`
                              }
                              alt={fullName}
                            />

                          ) : (

                            <div className="employee-no-image">
                              <span>
                                {fullName.charAt(0).toUpperCase()}
                              </span>
                            </div>

                          )}

                        </div>

                        {/* EMPLOYEE INFORMATION */}
                        <div className="employee-card-body">

                          <span className="employee-role">
                            {employee.role || "Employee"}
                          </span>

                          {/* STATUS */}
                          <div className="mt-2">

                            <span
                              className={`badge ${
                                isActive
                                  ? "bg-success"
                                  : "bg-danger"
                              }`}
                            >
                              {isActive ? "Active" : "Inactive"}
                            </span>

                          </div>

                          <h5 className="employee-name mt-2">
                            {fullName}
                          </h5>

                          <p className="employee-id">
                            ID: {employee.employeeId || "-"}
                          </p>

                          <p className="employee-email">
                            {employee.email || "No email available"}
                          </p>

                          <p className="employee-contact">
                            {employee.contact || "No contact available"}
                          </p>

                          {/* VIEW AND EDIT */}
                          <div className="employee-card-actions">

                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() =>
                                navigate(`/EmployeeDetails/${id}`)
                              }
                            >
                              View
                            </button>

                            {isAdmin && (
                              <button
                                type="button"
                                className="btn btn-info btn-sm"
                                onClick={() =>
                                  navigate(`/EditEmployee/${id}`)
                                }
                              >
                                Edit
                              </button>
                            )}

                            {/* ACTIVATE / DEACTIVATE */}
                            {isAdmin && (
                              <button
                                type="button"
                                className={
                                  isActive
                                    ? "btn btn-warning btn-sm"
                                    : "btn btn-success btn-sm"
                                }
                                onClick={() =>
                                  handleEmployeeStatus(employee)
                                }
                                disabled={statusLoading === id}
                              >
                                {statusLoading === id
                                  ? "Please wait..."
                                  : isActive
                                  ? "Deactivate"
                                  : "Reactivate"}
                              </button>
                            )}

                          </div>

                          {/* LOGIN ACCOUNT ACTION */}
                          {isAdmin && (
                            <div className="employee-account-action mt-3">

                              {!isActive ? (

                                <span className="text-muted">
                                  Account creation unavailable
                                </span>

                              ) : employee.user ? (

                                <span className="employee-account-created">
                                  ✓ Account Created
                                </span>

                              ) : canCreateEmployeeLogin(employee) ? (

                                <button
                                  type="button"
                                  className="btn btn-outline-primary btn-sm"
                                  onClick={() =>
                                    handleCreateLogin(employee)
                                  }
                                >
                                  + Create Login
                                </button>

                              ) : (

                                <span className="text-muted">
                                  Login not available
                                </span>

                              )}

                            </div>
                          )}

                        </div>

                      </div>

                    </div>
                  );
                })}

              </div>

            )}
          </>
        )}

        {/* ========================================
            CREATE LOGIN MODAL
        ======================================== */}

        {selectedEmployee && (

          <div
            className="employee-modal-overlay"
            onClick={closeLoginModal}
          >

            <div
              className="employee-modal"
              onClick={(e) => e.stopPropagation()}
            >

              {/* MODAL HEADER */}
              <div className="employee-modal-header">

                <h5>
                  Create Employee Login
                </h5>

                <button
                  type="button"
                  className="btn-close"
                  onClick={closeLoginModal}
                  aria-label="Close"
                  disabled={accountLoading}
                ></button>

              </div>

              {/* MODAL FORM */}
              <form onSubmit={handleCreateAccount}>

                <div className="employee-modal-body">

                  <p>
                    Create a login account for{" "}
                    <strong>
                      {selectedEmployee.name ||
                        [
                          selectedEmployee.firstName,
                          selectedEmployee.middleName,
                          selectedEmployee.lastName,
                        ]
                          .filter(Boolean)
                          .join(" ")}
                    </strong>
                  </p>

                  <p>
                    Designation:{" "}
                    <strong>
                      {selectedEmployee.role}
                    </strong>
                  </p>

                  <p>
                    Email:{" "}
                    <strong>
                      {selectedEmployee.email || "-"}
                    </strong>
                  </p>

                  <label className="form-label">
                    Login Password
                  </label>

                  <input
                    type="password"
                    className="form-control"
                    placeholder="Enter password (minimum 6 characters)"
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    minLength={6}
                    required
                    disabled={accountLoading}
                  />

                </div>

                {/* MODAL FOOTER */}
                <div className="employee-modal-footer">

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={closeLoginModal}
                    disabled={accountLoading}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={accountLoading}
                  >
                    {accountLoading
                      ? "Creating..."
                      : "Create Account"}
                  </button>

                </div>

              </form>

            </div>

          </div>

        )}

      </div>

    </Layout>
  );
}

export default ViewAllEmployee;
