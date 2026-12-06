
// import React from "react";
// import {
//   BrowserRouter,
//   Routes,
//   Route,
//   Navigate,
// } from "react-router-dom";

// import Login from "./login";
// import SignUp from "./signup";
// import Dashboard from "./Dashboard";

// import ViewAllClass from "./ViewAllClass";
// import AddNewClass from "./AddNewClass";
// import EditClass from "./EditClass";
// import ViewClassSubjects from "./ViewClassSubjects";
// import AddAssignSubject from "./AddAssignSubject";
// import EditAssignedSubject from "./EditAssignedSubject.jsx";

// import StudentAdmission from "./StudentAdmission.jsx";
// import StudentList from "./StudentList.jsx";
// import EditStudent from "./EditStudent.jsx";
// import ViewStudent from "./ViewStudent.jsx";

// import AddEmployee from "./addEmployee.jsx";
// import ViewAllEmployee from "./ViewAllEmployee.jsx";
// import EditEmployee from "./EditEmployee";
// import EmployeeDetails from "./EmployeeDetails.jsx";
// import JobLetter from "./JobLetter.jsx";

// import EmployeeAttendance from "./EmployeeAttendance.jsx";
// import MarkEmployeeAttendance from "./MarkEmployeeAttendance";
// import StudentAttendance from "./StudentAttendance";
// import MarkStudentAttendance from "./MarkStudentAttendance";
// import ViewAttendance from "./ViewAttendance";

// import FeesStructure from "./FeesStructure.jsx";
// import ViewStudentFeesDetails from "./ViewStudentFeesDetails.jsx";
// import StudentFeeDetails from "./StudentFeeDetails.jsx";
// import StudentFeeAssignment from "./StudentFeeAssignment";
// import FeeCollectionReports from "./FeeCollectionReports";

// import CreateTimeSlots from "./CreateTimeSlots";
// import CreateTimeTable from "./CreateTimeTable";
// import ViewTimeTable from "./ViewTimeTable";

// import ViewAllBooks from "./ViewAllBooks";
// import AddBook from "./AddBook";
// import ViewIssuedBooks from "./ViewIssuedBooks";
// import AddIssuedBook from "./AddIssuedBook";
// import ReturnBook from "./ReturnBook";

// import UserProfile from "./UserProfile";
// import PrivateRoute from "./components/PrivateRoute.jsx";

// // Role groups
// // const ADMIN = ["admin"];

// // const ADMIN_TEACHER = ["admin", "teacher"];

// // const ADMIN_LIBRARIAN = ["admin", "librarian"];

// // const ALL_ROLES = [
// //   "admin",
// //   "principal",
// //   "teacher",
// //   "student",
// //   "librarian",
// //   "accountant",
// // ];

// // Role groups
// const ADMIN = ["admin"];

// const ADMIN_TEACHER = ["admin", "teacher"];

// const ADMIN_PRINCIPAL_TEACHER = [
//   "admin",
//   "principal",
//   "teacher",
// ];

// const STUDENT_VIEW_ROLES = [
//   "admin",
//   "principal",
//   "teacher",
//   "accountant",
// ];

// const FEE_VIEW_ROLES = [
//   "admin",
//   "principal",
//   "accountant",
// ];

// const FEE_MANAGE_ROLES = [
//   "admin",
//   "accountant",
// ];

// const ADMIN_LIBRARIAN = [
//   "admin",
//   "librarian",
// ];

// const ALL_ROLES = [
//   "admin",
//   "principal",
//   "teacher",
//   "student",
//   "librarian",
//   "accountant",
// ];

// // Reusable protected route
// const protect = (element, allowedRoles = ALL_ROLES) => (
//   <PrivateRoute allowedRoles={allowedRoles}>
//     {element}
//   </PrivateRoute>
// );

// function App() {
//   return (
//     <BrowserRouter>
//       <Routes>

//         {/* Public routes */}
//         <Route
//           path="/"
//           element={<Navigate to="/login" replace />}
//         />

//         <Route path="/login" element={<Login />} />

//         <Route path="/signup" element={<SignUp />} />

//         {/* Unauthorized page */}
//         <Route
//           path="/unauthorized"
//           element={
//             <div style={{ padding: "40px", textAlign: "center" }}>
//               <h2>Access Denied</h2>
//               <p>You do not have permission to access this page.</p>
//             </div>
//           }
//         />

//         {/* Dashboard - all roles */}
//         <Route
//           path="/dashboard"
//           element={protect(<Dashboard />)}
//         />

//         {/* Class management */}
//         <Route
//           path="/viewAllClass"
//           element={protect(<ViewAllClass />, ADMIN_TEACHER)}
//         />

//         <Route
//           path="/addNewClass"
//           element={protect(<AddNewClass />, ADMIN_TEACHER)}
//         />

//         <Route
//           path="/editclass/:id"
//           element={protect(<EditClass />, ADMIN_TEACHER)}
//         />

//         {/* Subject management */}
//         <Route
//           path="/viewclasssubjects/:id"
//           element={protect(<ViewClassSubjects />, ADMIN_TEACHER)}
//         />

//         <Route
//           path="/ViewClassSubjects"
//           element={protect(<ViewClassSubjects />, ADMIN_TEACHER)}
//         />

//         <Route
//           path="/AddAssignSubject"
//           element={protect(<AddAssignSubject />, ADMIN_TEACHER)}
//         />

//         <Route
//           path="/EditAssignedSubject/:id"
//           element={protect(<EditAssignedSubject />, ADMIN_TEACHER)}
//         />

//         {/* Student management */}
//         <Route
//           path="/StudentAdmission"
//           element={protect(<StudentAdmission />, ADMIN_TEACHER)}
//         />

//         <Route
//           path="/StudentList"
//           element={protect(<StudentList />, ADMIN_TEACHER)}
//         />

//         <Route
//           path="/edit-student/:id"
//           element={protect(<EditStudent />, ADMIN_TEACHER)}
//         />

//         <Route
//           path="/ViewStudent/:id"
//           element={protect(<ViewStudent />, ADMIN_TEACHER)}
//         />

//         {/* Employee management - Admin only */}
//         <Route
//           path="/AddEmployee"
//           element={protect(<AddEmployee />, ADMIN)}
//         />

//         <Route
//           path="/ViewAllEmployee"
//           element={protect(<ViewAllEmployee />, ADMIN_TEACHER)}
//         />

//         <Route
//           path="/EditEmployee/:id"
//           element={protect(<EditEmployee />, ADMIN)}
//         />

//         <Route
//           path="/EmployeeDetails/:id"
//           element={protect(<EmployeeDetails />, ADMIN_TEACHER)}
//         />

//         <Route
//           path="/JobLetter"
//           element={protect(<JobLetter />, ADMIN)}
//         />

//         <Route
//           path="/JobLetter/:id"
//           element={protect(<JobLetter />, ADMIN)}
//         />

//         {/* Employee attendance */}
//         <Route
//           path="/EmployeeAttendance"
//           element={protect(<EmployeeAttendance />, ADMIN_TEACHER)}
//         />

//         <Route
//           path="/mark-employee-attendance"
//           element={protect(<MarkEmployeeAttendance />, ADMIN)}
//         />

//         {/* Student attendance */}
//         <Route
//           path="/student-attendance"
//           element={protect(<StudentAttendance />, ADMIN_TEACHER)}
//         />

//         <Route
//           path="/mark-student-attendance"
//           element={protect(<MarkStudentAttendance />, ADMIN_TEACHER)}
//         />

//         <Route
//           path="/view-attendance"
//           element={protect(<ViewAttendance />, ADMIN_TEACHER)}
//         />

//         {/* Fees management */}
//         <Route
//           path="/FeesStructure"
//           element={protect(<FeesStructure />, ADMIN)}
//         />

//         <Route
//           path="/StudentFeeDetails/:id"
//           element={protect(<StudentFeeDetails />, ADMIN)}
//         />

//         <Route
//           path="/ViewStudentFeesDetails"
//           element={protect(<ViewStudentFeesDetails />, ADMIN)}
//         />

//         <Route
//           path="/student-fee-assignment"
//           element={protect(<StudentFeeAssignment />, ADMIN)}
//         />

//         <Route
//           path="/fee-collection-reports"
//           element={protect(<FeeCollectionReports />, ADMIN)}
//         />

//         {/* Timetable */}
//         <Route
//           path="/create-time-slots"
//           element={protect(<CreateTimeSlots />, ADMIN)}
//         />

//         <Route
//           path="/create-time-table"
//           element={protect(<CreateTimeTable />, ADMIN)}
//         />

//         <Route
//           path="/view-timetable"
//           element={protect(
//             <ViewTimeTable />,
//             ["admin", "teacher", "student"]
//           )}
//         />

//         {/* Library - Admin and Librarian */}
//         <Route
//           path="/view-all-books"
//           element={protect(<ViewAllBooks />, ADMIN_LIBRARIAN)}
//         />

//         <Route
//           path="/add-book"
//           element={protect(<AddBook />, ADMIN_LIBRARIAN)}
//         />

//         <Route
//           path="/view-issued-books"
//           element={protect(<ViewIssuedBooks />, ADMIN_LIBRARIAN)}
//         />

//         <Route
//           path="/add-issued-book"
//           element={protect(<AddIssuedBook />, ADMIN_LIBRARIAN)}
//         />

//         <Route
//           path="/return-book"
//           element={protect(<ReturnBook />, ADMIN_LIBRARIAN)}
//         />

//         {/* User profile - all roles */}
//         <Route
//           path="/user-profile"
//           element={protect(<UserProfile />)}
//         />

//       </Routes>
//     </BrowserRouter>
//   );
// }

// export default App;

import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Login from "./login";
import SignUp from "./signup";
import Dashboard from "./Dashboard";

import ViewAllClass from "./ViewAllClass";
import AddNewClass from "./AddNewClass";
import EditClass from "./EditClass";
import ViewClassSubjects from "./ViewClassSubjects";
import AddAssignSubject from "./AddAssignSubject";
import EditAssignedSubject from "./EditAssignedSubject.jsx";

import StudentAdmission from "./StudentAdmission.jsx";
import StudentList from "./StudentList.jsx";
import EditStudent from "./EditStudent.jsx";
import ViewStudent from "./ViewStudent.jsx";

import AddEmployee from "./addEmployee.jsx";
import ViewAllEmployee from "./ViewAllEmployee.jsx";
import EditEmployee from "./EditEmployee";
import EmployeeDetails from "./EmployeeDetails.jsx";
import JobLetter from "./JobLetter.jsx";

import EmployeeAttendance from "./EmployeeAttendance.jsx";
import MarkEmployeeAttendance from "./MarkEmployeeAttendance";
import StudentAttendance from "./StudentAttendance";
import MarkStudentAttendance from "./MarkStudentAttendance";
import ViewAttendance from "./ViewAttendance";

import FeesStructure from "./FeesStructure.jsx";
import ViewStudentFeesDetails from "./ViewStudentFeesDetails.jsx";
import StudentFeeDetails from "./StudentFeeDetails.jsx";
import StudentFeeAssignment from "./StudentFeeAssignment";
import FeeCollectionReports from "./FeeCollectionReports";

import CreateTimeSlots from "./CreateTimeSlots";
import CreateTimeTable from "./CreateTimeTable";
import ViewTimeTable from "./ViewTimeTable";

import ViewAllBooks from "./ViewAllBooks";
import AddBook from "./AddBook";
import ViewIssuedBooks from "./ViewIssuedBooks";
import AddIssuedBook from "./AddIssuedBook";
import ReturnBook from "./ReturnBook";
import MyAttendance from "./MyAttendance";
import MyFees from "./MyFees";
import ViewEmployeeAttendance from "./ViewEmployeeAttendance.jsx";
import EnterStudentMarks from "./EnterStudentMarks";
import ViewStudentMarks from "./ViewStudentMarks";
import MyMarks from "./MyMarks";
import ManageAssignments from "./ManageAssignments";
import MyAssignments from "./MyAssignments";
import AssignmentSubmissions from "./AssignmentSubmissions";
import MyEmployment from "./MyEmployment";
import MyEmployeeAttendance from "./MyEmployeeAttendance";
import ManageSalary from "./ManageSalary";

import UserProfile from "./UserProfile";
import PrivateRoute from "./components/PrivateRoute.jsx";
import MySalary from "./MySalary";
import ExamManagement from "./ExamManagement.jsx";
import ForgotPassword from "./ForgotPassword";
import AddExpense from "./AddExpense";
import ViewExpenses from "./ViewExpenses";
import EditBook from "./EditBook";
import Notifications from "./Notifications";
import SendNotification from "./SendNotification";

// ========================================
// ROLE GROUPS
// ========================================

// Admin only
const ADMIN = ["admin"];

// Admin and Teacher
const ADMIN_TEACHER = ["admin", "teacher"];
// Admin and Principal
const ADMIN_PRINCIPAL = [
  "admin",
  "principal",
];

// Admin, Principal and Teacher
const ADMIN_PRINCIPAL_TEACHER = [
  "admin",
  "principal",
  "teacher",
];

// Student list and student details viewing
const STUDENT_VIEW_ROLES = [
  "admin",
  "principal",
  "teacher",
  "accountant",
];

// Principal, Admin and Accountant - fee viewing
const FEE_VIEW_ROLES = [
  "admin",
  "principal",
  "accountant",
];

// Admin and Accountant - fee management
const FEE_MANAGE_ROLES = [
  "admin",
  "accountant",
];

// Admin and Librarian
const ADMIN_LIBRARIAN = [
  "admin",
  "librarian",
];

// All six login roles
const ALL_ROLES = [
  "admin",
  "principal",
  "teacher",
  "student",
  "librarian",
  "accountant",
];

// ========================================
// REUSABLE PROTECTED ROUTE
// ========================================

const protect = (element, allowedRoles = ALL_ROLES) => (
  <PrivateRoute allowedRoles={allowedRoles}>
    {element}
  </PrivateRoute>
);

function App() {
  return (
    <BrowserRouter>
    <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="colored"
      />
      <Routes>

        {/* ==================================
            PUBLIC ROUTES
        ================================== */}

        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route
          path="/login"
          element={<Login />}
        />
        <Route
  path="/forgot-password"
  element={<ForgotPassword />}
/>

        <Route
          path="/signup"
          element={<SignUp />}
        />

        {/* ==================================
            UNAUTHORIZED PAGE
        ================================== */}

        <Route
          path="/unauthorized"
          element={
            <div style={{ padding: "40px", textAlign: "center" }}>
              <h2>Access Denied</h2>
              <p>
                You do not have permission to access this page.
              </p>
            </div>
          }
        />

        {/* ==================================
            DASHBOARD
            All roles
        ================================== */}

        <Route
          path="/dashboard"
          element={protect(<Dashboard />)}
        />
        {/* Notifications - All login roles */}
<Route
  path="/notifications"
  element={protect(<Notifications />, ALL_ROLES)}
/>
<Route
  path="/send-notification"
  element={protect(<SendNotification />, ["admin"])}
/>

        {/* ==================================
            CLASS MANAGEMENT
        ================================== */}

        {/* View classes - Admin, Principal, Teacher */}
        <Route
          path="/viewAllClass"
          element={protect(
            <ViewAllClass />,
            ADMIN_PRINCIPAL_TEACHER
          )}
        />

        {/* Add class - Admin and Teacher */}
        <Route
          path="/addNewClass"
          element={protect(
            <AddNewClass />,
            ADMIN_TEACHER
          )}
        />

        {/* Edit class - Admin and Teacher */}
        <Route
          path="/editclass/:id"
          element={protect(
            <EditClass />,
            ADMIN_TEACHER
          )}
        />

        {/* ==================================
            SUBJECT MANAGEMENT
        ================================== */}

        {/* View subjects */}
        <Route
          path="/viewclasssubjects/:id"
          element={protect(
            <ViewClassSubjects />,
            ADMIN_PRINCIPAL_TEACHER
          )}
        />

        <Route
          path="/ViewClassSubjects"
          element={protect(
            <ViewClassSubjects />,
            ADMIN_PRINCIPAL_TEACHER
          )}
        />

        {/* Add and assign subjects */}
        <Route
          path="/AddAssignSubject"
          element={protect(
            <AddAssignSubject />,
            ADMIN_TEACHER
          )}
        />
        <Route
  path="/enter-student-marks"
  element={protect(
    <EnterStudentMarks />,
    ["teacher"]
  )}
/>
<Route
  path="/view-student-marks"
  element={protect(
    <ViewStudentMarks />,
    ["teacher"]
  )}
/>
<Route
  path="/my-marks"
  element={protect(
    <MyMarks />,
    ["student"]
  )}
/>
{/* Teacher - Manage Assignments */}
<Route
  path="/manage-assignments"
  element={protect(
    <ManageAssignments />,
    ["teacher"]
  )}
/>

{/* Teacher - View Student Submissions */}
<Route
  path="/assignment-submissions/:id"
  element={protect(
    <AssignmentSubmissions />,
    ["teacher"]
  )}
/>

{/* Student - My Assignments */}
<Route
  path="/my-assignments"
  element={protect(
    <MyAssignments />,
    ["student"]
  )}
/>
{/* Teacher - My Employment */}
<Route
  path="/my-employment"
  element={protect(
    <MyEmployment />,
    ["teacher"]
  )}
/>
{/* Teacher - My Own Attendance */}
<Route
  path="/my-employee-attendance"
  element={protect(
    <MyEmployeeAttendance />,
    ["teacher"]
  )}
/>
<Route
  path="/my-salary"
  element={protect(<MySalary />, ["teacher"])}

/>

<Route
  path="/manage-salary"
  element={protect(<ManageSalary />, ["admin"])}
/>
        {/* Edit assigned subject */}
        <Route
          path="/EditAssignedSubject/:id"
          element={protect(
            <EditAssignedSubject />,
            ADMIN_TEACHER
          )}
        />

        {/* ==================================
            STUDENT MANAGEMENT
        ================================== */}

        {/* Student admission - Admin and Teacher */}
        <Route
          path="/StudentAdmission"
          element={protect(
            <StudentAdmission />,
            ADMIN_TEACHER
          )}
        />

        {/* View student list */}
        <Route
          path="/StudentList"
          element={protect(
            <StudentList />,
            STUDENT_VIEW_ROLES
          )}
        />

        {/* Edit student - Admin and Teacher */}
        <Route
          path="/edit-student/:id"
          element={protect(
            <EditStudent />,
            ADMIN_TEACHER
          )}
        />

        {/* View student details */}
        <Route
          path="/ViewStudent/:id"
          element={protect(
            <ViewStudent />,
            STUDENT_VIEW_ROLES
          )}
        />

        {/* ==================================
            EMPLOYEE MANAGEMENT
        ================================== */}

        {/* Add employee - Admin only */}
        <Route
          path="/AddEmployee"
          element={protect(
            <AddEmployee />,
            ADMIN
          )}
        />

        {/* View employees - Admin, Principal, Teacher */}
        <Route
          path="/ViewAllEmployee"
          element={protect(
            <ViewAllEmployee />,
            ADMIN_PRINCIPAL
          )}
        />

        {/* Edit employee - Admin only */}
        <Route
          path="/EditEmployee/:id"
          element={protect(
            <EditEmployee />,
            ADMIN
          )}
        />

        {/* View employee details */}
        <Route
          path="/EmployeeDetails/:id"
          element={protect(
            <EmployeeDetails />,
            ADMIN_PRINCIPAL
          )}
        />

        {/* Job letter - Admin only */}
        <Route
          path="/JobLetter"
          element={protect(
            <JobLetter />,
            ADMIN
          )}
        />

        <Route
          path="/JobLetter/:id"
          element={protect(
            <JobLetter />,
            ADMIN
          )}
        />

        {/* ==================================
            EMPLOYEE ATTENDANCE
        ================================== */}

        {/* View employee attendance */}
        <Route
          path="/EmployeeAttendance"
          element={protect(
            <EmployeeAttendance />,
            ADMIN_PRINCIPAL_TEACHER
          )}
        />
        {/* View employee attendance reports */}
<Route
  path="/view-employee-attendance"
  element={protect(
    <ViewEmployeeAttendance />,
    ADMIN_PRINCIPAL
  )}
/>

        {/* Mark employee attendance - Admin only */}
        <Route
          path="/mark-employee-attendance"
          element={protect(
            <MarkEmployeeAttendance />,
            ADMIN
          )}
        />

        {/* ==================================
            STUDENT ATTENDANCE
        ================================== */}

        {/* View student attendance */}
        <Route
          path="/student-attendance"
          element={protect(
            <StudentAttendance />,
            ADMIN_PRINCIPAL_TEACHER
          )}
        />

        {/* Mark student attendance */}
        <Route
          path="/mark-student-attendance"
          element={protect(
            <MarkStudentAttendance />,
            ADMIN_TEACHER
          )}
        />

        {/* View attendance */}
        <Route
          path="/view-attendance"
          element={protect(
            <ViewAttendance />,
            ADMIN_PRINCIPAL_TEACHER
          )}
        />

        {/* ==================================
            FEES MANAGEMENT
        ================================== */}

        {/* Fee structure - Admin and Accountant */}
        <Route
          path="/FeesStructure"
          element={protect(
            <FeesStructure />,
            FEE_MANAGE_ROLES
          )}
        />

        {/* Individual student fee/payment details */}
        <Route
          path="/StudentFeeDetails/:id"
          element={protect(
            <StudentFeeDetails />,
            FEE_MANAGE_ROLES
          )}
        />

        {/* View student fee details */}
        <Route
          path="/ViewStudentFeesDetails"
          element={protect(
            <ViewStudentFeesDetails />,
            FEE_VIEW_ROLES
          )}
        />

        {/* Student fee assignment - Admin and Accountant */}
        <Route
          path="/student-fee-assignment"
          element={protect(
            <StudentFeeAssignment />,
            FEE_MANAGE_ROLES
          )}
        />

        {/* Fee collection reports */}
        <Route
          path="/fee-collection-reports"
          element={protect(
            <FeeCollectionReports />,
            FEE_VIEW_ROLES
          )}
        />

        {/* ==================================
            TIMETABLE
        ================================== */}

        {/* Create time slots - Admin and Teacher */}
        <Route
          path="/create-time-slots"
          element={protect(
            <CreateTimeSlots />,
            ADMIN_TEACHER
          )}
        />

        {/* Create timetable - Admin and Teacher */}
        <Route
          path="/create-time-table"
          element={protect(
            <CreateTimeTable />,
            ADMIN_TEACHER
          )}
        />

        {/* View timetable - Admin, Teacher and Student */}
        <Route
          path="/view-timetable"
          element={protect(
            <ViewTimeTable />,
            ["admin", "teacher", "student"]
          )}
        />

        {/* ==================================
            LIBRARY MANAGEMENT
        ================================== */}

        {/* View books */}
        <Route
          path="/view-all-books"
          element={protect(
            <ViewAllBooks />,
            ADMIN_LIBRARIAN
          )}
        />

        {/* Add books */}
        <Route
          path="/add-book"
          element={protect(
            <AddBook />,
            ADMIN_LIBRARIAN
          )}
        />
        <Route
  path="/edit-book/:id"
  element={protect(<EditBook />, ADMIN_LIBRARIAN)}
/>

        {/* View issued books */}
        <Route
          path="/view-issued-books"
          element={protect(
            <ViewIssuedBooks />,
            ADMIN_LIBRARIAN
          )}
        />

        {/* Issue books */}
        <Route
          path="/add-issued-book"
          element={protect(
            <AddIssuedBook />,
            ADMIN_LIBRARIAN
          )}
        />

        {/* Return books */}
        <Route
          path="/return-book"
          element={protect(
            <ReturnBook />,
            ADMIN_LIBRARIAN
          )}
        />
        <Route
  path="/my-attendance"
  element={protect(<MyAttendance />, ["student"])}
/>
<Route
  path="/my-fees"
  element={protect(<MyFees />, ["student"])}
/>

        {/* ==================================
            USER PROFILE
            All roles
        ================================== */}

        <Route
          path="/user-profile"
          element={protect(
            <UserProfile />,
            ALL_ROLES
          )}
        />
        <Route
  path="/exam"
  element={protect(<ExamManagement />, ["admin", "principal", "teacher"])}
/>
<Route
  path="/add-expense"
  element={<PrivateRoute allowedRoles={["admin", "accountant"]}><AddExpense /></PrivateRoute>}
/>
<Route
  path="/view-expenses"
  element={
    <PrivateRoute allowedRoles={["admin", "principal", "accountant"]}>
      <ViewExpenses />
    </PrivateRoute>
  }
/>

        {/* ==================================
            UNKNOWN ROUTES
        ================================== */}

        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
