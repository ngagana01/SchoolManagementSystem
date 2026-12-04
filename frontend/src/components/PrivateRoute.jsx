
import React from "react";
import { Navigate } from "react-router-dom";

function PrivateRoute({ children, allowedRoles = [] }) {
  const token = localStorage.getItem("token");
  const storedUser = localStorage.getItem("user");

  // Check login token
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Read logged-in user details
  let user;

  try {
    user = storedUser ? JSON.parse(storedUser) : null;
  } catch (error) {
    user = null;
  }

  // User information must be available
  if (!user || !user.role) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    return <Navigate to="/login" replace />;
  }

  const userRole = String(user.role).trim().toLowerCase();

  const permittedRoles = allowedRoles.map((role) =>
    String(role).trim().toLowerCase()
  );

  // Admin can access all protected pages
  if (userRole === "admin") {
    return children;
  }

  // If no roles are specified, allow any logged-in user
  if (permittedRoles.length === 0) {
    return children;
  }

  // Check role permission
  if (permittedRoles.includes(userRole)) {
    return children;
  }

  // Access denied
  return <Navigate to="/unauthorized" replace />;
}

export default PrivateRoute;
