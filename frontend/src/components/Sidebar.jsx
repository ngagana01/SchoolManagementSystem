
import React, { useRef, useLayoutEffect } from "react";
import { Link, useNavigate, NavLink } from "react-router-dom";
import "./Sidebar.css";
import schoolLogo from "../assets/school-logo.webp";
function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate();
  // Preserve sidebar scroll position between page navigation
const sidebarRef = useRef(null);

const sidebarScrollKey = `sms-sidebar-scroll-${String(
  JSON.parse(localStorage.getItem("user") || "null")?.role || "guest"
).toLowerCase()}`;

// Restore previous scroll position
useLayoutEffect(() => {
  const savedPosition = sessionStorage.getItem(sidebarScrollKey);

  if (sidebarRef.current && savedPosition !== null) {
    sidebarRef.current.scrollTop = Number(savedPosition);
  }
}, [sidebarScrollKey]);

// Save scroll position whenever sidebar scrolls
const handleSidebarScroll = () => {
  if (sidebarRef.current) {
    sessionStorage.setItem(
      sidebarScrollKey,
      String(sidebarRef.current.scrollTop)
    );
  }
};

// Save position before navigating
const handleMenuClick = () => {
  if (sidebarRef.current) {
    sessionStorage.setItem(
      sidebarScrollKey,
      String(sidebarRef.current.scrollTop)
    );
  }

  if (onClose) {
    onClose();
  }
};

  // Get logged-in user
  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch (error) {
    user = null;
  }

  const role = String(user?.role || "").trim().toLowerCase();

  // User roles
  const isAdmin = role === "admin";
  const isPrincipal = role === "principal";
  const isTeacher = role === "teacher";
  const isStudent = role === "student";
  const isLibrarian = role === "librarian";
  const isAccountant = role === "accountant";

  // Role permissions
  const canManageClasses = isAdmin || isTeacher;
  const canViewClasses = canManageClasses || isPrincipal;

  const canManageStudents = isAdmin || isTeacher;
  const canViewStudents =
    canManageStudents || isPrincipal || isAccountant;

  // Only Admin and Principal can view all employees
  const canViewEmployees = isAdmin || isPrincipal;

  const canViewAttendance =
    isAdmin || isTeacher || isPrincipal;

  const canManageLibrary = isAdmin || isLibrarian;

  const canViewFees =
    isAdmin || isPrincipal || isAccountant;

  const canManageFees = isAdmin || isAccountant;

  const canViewTimetable =
    isAdmin || isTeacher || isStudent;

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    if (onClose) {
      onClose();
    }

    navigate("/login");
  };
  
// ========================================
// TEACHER SIDEBAR
// ========================================
if (isTeacher) {
  return (
    //<aside className={`sidebar${isOpen ? " open" : ""}`}>
    <aside
  ref={sidebarRef}
  onScroll={handleSidebarScroll}
  className={`sidebar${isOpen ? " open" : ""}`}
>
      <div className="sidebar-logo">
  <img
    src={schoolLogo}
    alt="School Logo"
    className="sidebar-logo-image"
  />

  <div className="sidebar-brand-name">
    <strong>SCHOOL</strong>
    <span>MANAGEMENT SYSTEM</span>
  </div>
</div>

     <div className="sidebar-menu" onClick={handleMenuClick}>

        {/* CLASS */}
        <div className="sidebar-section-title">
          <i className="bi bi-mortarboard"></i>
          <span>Class</span>
        </div>

        <Link to="/viewAllClass" className="sidebar-subitem">
          <i className="bi bi-journal-text"></i>
          <span>View All Class</span>
        </Link>

        {/* SUBJECTS */}
        <div className="sidebar-section-title">
          <i className="bi bi-book"></i>
          <span>Subjects</span>
        </div>

        <Link to="/ViewClassSubjects" className="sidebar-subitem">
          <i className="bi bi-journal"></i>
          <span>All Class & Subjects</span>
        </Link>

        {/* STUDENTS */}
        <div className="sidebar-section-title">
          <i className="bi bi-people"></i>
          <span>Students</span>
        </div>

        <Link to="/StudentList" className="sidebar-subitem">
          <i className="bi bi-people"></i>
          <span>Student List</span>
        </Link>

        {/* ATTENDANCE */}
        <div className="sidebar-section-title">
          <i className="bi bi-calendar-check"></i>
          <span>Attendance</span>
        </div>
        
        <Link to="/student-attendance" className="sidebar-subitem">
          <i className="bi bi-person-check"></i>
          <span>Student Attendance</span>
        </Link>

        <Link to="/view-attendance" className="sidebar-subitem">
          <i className="bi bi-clipboard-data"></i>
          <span>View Student Attendance</span>
        </Link>

        {/* MY EMPLOYMENT */}
        <div className="sidebar-section-title">
          <i className="bi bi-person-workspace"></i>
          <span>My Employment</span>
        </div>

        <Link to="/my-employment" className="sidebar-subitem">
          <i className="bi bi-person-badge"></i>
          <span>My Employment Details</span>
        </Link>

        <Link to="/my-employee-attendance" className="sidebar-subitem">
          <i className="bi bi-calendar-check"></i>
          <span>My Attendance</span>
        </Link>

        <Link to="/my-salary" className="sidebar-subitem">
          <i className="bi bi-wallet2"></i>
          <span>My Salary</span>
        </Link>

        {/* EXAMINATIONS */}
        <div className="sidebar-section-title">
          <i className="bi bi-journal-check"></i>
          <span>Examinations</span>
        </div>

        <Link to="/enter-student-marks" className="sidebar-subitem">
          <i className="bi bi-pencil-square"></i>
          <span>Enter Student Marks</span>
        </Link>

        <Link to="/view-student-marks" className="sidebar-subitem">
          <i className="bi bi-table"></i>
          <span>View Student Marks</span>
        </Link>

        <Link to="/manage-assignments" className="sidebar-subitem">
          <i className="bi bi-journal-plus"></i>
          <span>Manage Assignments</span>
        </Link>

        {/* TIME TABLE */}
        <div className="sidebar-section-title">
          <i className="bi bi-clock"></i>
          <span>Time Table</span>
        </div>

        <Link to="/view-timetable" className="sidebar-subitem">
          <i className="bi bi-calendar3"></i>
          <span>View Time Table</span>
        </Link>

        

        {/* MY PROFILE */}
        <Link to="/user-profile" className="sidebar-item">
          <i className="bi bi-person-circle"></i>
          <span>My Profile</span>
        </Link>

        {/* LOGOUT */}
        <Link
          to="/login"
          className="sidebar-item logout"
          onClick={handleLogout}
        >
          <i className="bi bi-box-arrow-right"></i>
          <span>Logout</span>
        </Link>

      </div>
    </aside>
  );
}

  return (
    <aside
      ref={sidebarRef}
      onScroll={handleSidebarScroll}
      className={`sidebar${isOpen ? " open" : ""}`}
    >

      <div className="sidebar-logo">
  <img
    src={schoolLogo}
    alt="School Logo"
    className="sidebar-logo-image"
  />

  <div className="sidebar-brand-name">
    <strong>SCHOOL</strong>
    <span>MANAGEMENT SYSTEM</span>
  </div>
</div>

    <div className="sidebar-menu" onClick={handleMenuClick}>

        {/* Dashboard - All Roles */}
        <Link to="/dashboard" className="sidebar-item">
          <i className="bi bi-grid"></i>
          <span>Dashboard</span>
        </Link>

        {/* Class */}
        {canViewClasses && (
          <>
            <div className="sidebar-section-title">
              <i className="bi bi-mortarboard"></i>
              <span>Class</span>
            </div>

            <Link to="/viewAllClass" className="sidebar-subitem">
              <i className="bi bi-journal-text"></i>
              <span>View All Class</span>
            </Link>

            {/* Admin and Teacher only */}
            {canManageClasses && (
              <Link to="/addNewClass" className="sidebar-subitem">
                <i className="bi bi-plus-square"></i>
                <span>Add New Class</span>
              </Link>
            )}
          </>
        )}

        {/* Subjects */}
        {canViewClasses && (
          <>
            <div className="sidebar-section-title">
              <i className="bi bi-book"></i>
              <span>Subject</span>
            </div>

            <Link to="/ViewClassSubjects" className="sidebar-subitem">
              <i className="bi bi-journal"></i>
              <span>All Class & Subjects</span>
            </Link>

            {/* Admin and Teacher only */}
            {canManageClasses && (
              <Link to="/AddAssignSubject" className="sidebar-subitem">
                <i className="bi bi-plus-square"></i>
                <span>Add & Assign Subjects</span>
              </Link>
            )}
          </>
        )}

        {/* Students */}
        {canViewStudents && (
          <>
            <div className="sidebar-section-title">
              <i className="bi bi-people"></i>
              <span>Students</span>
            </div>

            {/* Admin and Teacher only */}
            {canManageStudents && (
              <Link to="/StudentAdmission" className="sidebar-subitem">
                <i className="bi bi-person-plus"></i>
                <span>Student Admission</span>
              </Link>
            )}

            <Link to="/StudentList" className="sidebar-subitem">
              <i className="bi bi-people"></i>
              <span>All Student List</span>
            </Link>
          </>
        )}

        {/* Employee */}
        {canViewEmployees && (
          <>
            <div className="sidebar-section-title">
              <i className="bi bi-person-badge"></i>
              <span>Employee</span>
            </div>

            {/* Admin only */}
            {isAdmin && (
              <Link to="/AddEmployee" className="sidebar-subitem">
                <i className="bi bi-person-plus"></i>
                <span>Add Employee</span>
              </Link>
            )}

            <Link to="/ViewAllEmployee" className="sidebar-subitem">
              <i className="bi bi-person-lines-fill"></i>
              <span>View All Employee</span>
            </Link>

            <Link to="/manage-salary" className="sidebar-subitem">
              <i className="bi bi-cash-coin me-2"></i>
              <span>Manage Salary</span>
            </Link>

            {/* Admin only */}
            {isAdmin && (
              <Link to="/JobLetter" className="sidebar-subitem">
                <i className="bi bi-file-earmark-text"></i>
                <span>Job Letter</span>
              </Link>
              
              
            )}
          </>
        )}
        


        {/* Attendance */}
        {canViewAttendance && (
          <>
            <div className="sidebar-section-title">
              <i className="bi bi-calendar-check"></i>
              <span>Attendance</span>
            </div>

            <Link to="/EmployeeAttendance" className="sidebar-subitem">
              <i className="bi bi-person-check"></i>
              <span>Employee Attendance</span>
            </Link>
{/* Admin and Principal only */}
{canViewEmployees && (
  <Link
    to="/view-employee-attendance"
    className="sidebar-subitem"
  >
    <i className="bi bi-clipboard-data"></i>
    <span>View Employee Attendance</span>
  </Link>
)}
            <Link to="/student-attendance" className="sidebar-subitem">
              <i className="bi bi-person-check"></i>
              <span>Student Attendance</span>
            </Link>

            <Link to="/view-attendance" className="sidebar-subitem">
              <i className="bi bi-calendar-check"></i>
              <span>View Attendance</span>
            </Link>

            {/* Admin and Teacher only */}
            {canManageStudents && (
              <Link to="/mark-student-attendance" className="sidebar-subitem">
                <i className="bi bi-calendar-plus"></i>
                <span>Mark Student Attendance</span>
              </Link>
            )}

            {/* Admin only */}
            {isAdmin && (
              <Link
                to="/mark-employee-attendance"
                className="sidebar-subitem"
              >
                <i className="bi bi-person-plus"></i>
                <span>Mark Employee Attendance</span>
              </Link>
            )}
          </>
        )}
{/* Teacher Personal Employment */}
{/* Teacher Personal Employment */}
{isTeacher && (
  <>
    <div className="sidebar-section-title">
      <i className="bi bi-person-workspace"></i>
      <span>My Employment</span>
    </div>

    <Link
      to="/my-employment"
      className="sidebar-subitem"
    >
      <i className="bi bi-person-badge"></i>
      <span>My Employment Details</span>
    </Link>

    <Link
      to="/my-employee-attendance"
      className="sidebar-subitem"
    >
      <i className="bi bi-calendar-check"></i>
      <span>My Attendance</span>
    </Link>
    <li>
  <Link to="/my-salary"
  className="sidebar-subitem">
    <i className="bi bi-wallet2 me-2"></i>
    My Salary
  </Link>
</li>
  </>
)}
                {/* Examinations - Teacher only */}
        {isTeacher && (
          <>
            <div className="sidebar-section-title">
              <i className="bi bi-journal-check"></i>
              <span>Examinations</span>
            </div>

            <Link
              to="/enter-student-marks"
              className="sidebar-subitem"
            >
              <i className="bi bi-pencil-square"></i>
              <span>Enter Student Marks</span>
            </Link>
            <Link
  to="/view-student-marks"
  className="sidebar-subitem"
>
  <i className="bi bi-table"></i>
  <span>View Student Marks</span>
</Link>
<Link
  to="/manage-assignments"
  className="sidebar-subitem"
>
  <i className="bi bi-journal-plus"></i>
  <span>Manage Assignments</span>
</Link>
          </>
        )}

        {/* Fees Collection */}
        {canViewFees && (
          <>
            <div className="sidebar-section-title">
              <i className="bi bi-wallet2"></i>
              <span>Fees Collection</span>
            </div>

            {/* Admin and Accountant */}
            {canManageFees && (
              <>
                <Link to="/FeesStructure" className="sidebar-subitem">
                  <i className="bi bi-wallet"></i>
                  <span>Fees Structure</span>
                </Link>

                <Link
                  to="/student-fee-assignment"
                  className="sidebar-subitem"
                >
                  <i className="bi bi-person-plus"></i>
                  <span>Student Fee Assignment</span>
                </Link>
              </>
            )}

            <Link
              to="/ViewStudentFeesDetails"
              className="sidebar-subitem"
            >
              <i className="bi bi-receipt"></i>
              <span>View Student Fees Details</span>
            </Link>

            <Link
              to="/fee-collection-reports"
              className="sidebar-subitem"
            >
              <i className="bi bi-file-earmark-bar-graph"></i>
              <span>Fees Collection Report</span>
            </Link>
          </>
        )}

        {/* Library */}
        {canManageLibrary && (
          <>
            <div className="sidebar-section-title">
              <i className="bi bi-building"></i>
              <span>Library</span>
            </div>

            <Link to="/view-all-books" className="sidebar-subitem">
              <i className="bi bi-bookmark-plus"></i>
              <span>View All Books</span>
            </Link>

            <Link to="/add-book" className="sidebar-subitem">
              <i className="bi bi-plus-square"></i>
              <span>Add Book</span>
            </Link>

            <Link to="/view-issued-books" className="sidebar-subitem">
              <i className="bi bi-journal-check"></i>
              <span>View Issued Books</span>
            </Link>

            <Link to="/add-issued-book" className="sidebar-subitem">
              <i className="bi bi-journal-plus"></i>
              <span>Issue Book</span>
            </Link>

            <Link to="/return-book" className="sidebar-subitem">
              <i className="bi bi-arrow-return-left"></i>
              <span>Return Book</span>
            </Link>
          </>
        )}

        {/* Timetable */}
        {canViewTimetable && (
          <>
            <div className="sidebar-section-title">
              <i className="bi bi-clock"></i>
              <span>Time Table</span>
            </div>

            {/* Admin, Teacher and Student */}
            <Link to="/view-timetable" className="sidebar-subitem">
              <i className="bi bi-calendar3"></i>
              <span>View Time Table</span>
            </Link>

            {/* Admin and Teacher only */}
            {(isAdmin || isTeacher) && (
              <>
                <Link to="/create-time-slots" className="sidebar-subitem">
                  <i className="bi bi-clock"></i>
                  <span>Create Time Slots</span>
                </Link>

                <Link to="/create-time-table" className="sidebar-subitem">
                  <i className="bi bi-calendar-plus"></i>
                  <span>Create Time Table</span>
                </Link>
              </>
            )}
          </>
        )}

        {/* Student Personal Details */}
        {isStudent && (
          <>
            <Link to="/my-fees" className="sidebar-item">
              <i className="bi bi-wallet2"></i>
              <span>My Fees</span>
            </Link>

            <Link to="/my-attendance" className="sidebar-item">
              <i className="bi bi-calendar-check"></i>
              <span>My Attendance</span>
            </Link>
            <Link to="/my-marks" className="sidebar-item">
  <i className="bi bi-journal-check"></i>
  <span>My Marks</span>
</Link>
<Link
  to="/my-assignments"
  className="sidebar-item"
>
  <i className="bi bi-journal-text"></i>
  <span>My Assignments</span>
</Link>
          </>
        )}
        {user?.role?.toLowerCase() === "admin" && (
  <NavLink to="/send-notification" className="sidebar-item">
    <i className="bi bi-bell"></i>
    <span>Send Notification</span>
  </NavLink>
)}

        {/* User Profile - All Roles */}
        <Link to="/user-profile" className="sidebar-item">
          <i className="bi bi-person-circle"></i>
          <span>My Profile</span>
        </Link>

        {/* Logout */}
        <Link
          to="/login"
          className="sidebar-item logout"
          onClick={handleLogout}
        >
          <i className="bi bi-box-arrow-right"></i>
          <span>Logout</span>
        </Link>

      </div>
    </aside>
  );
}

export default Sidebar;
