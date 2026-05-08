import { Navigate } from "react-router-dom";

// ProtectedRoute: checks if logged in + optionally a required role or allowed roles
export default function ProtectedRoute({ children, requiredRole, allowedRoles }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // Handle single requiredRole (backward compatibility for Admin)
  if (requiredRole && user.role !== requiredRole) {
    if (user.role === "pds_dealer") return <Navigate to="/pds-system" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  // Handle an array of allowed roles
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === "pds_dealer") return <Navigate to="/pds-system" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  // If this route does NOT have explicit role requirements, it's meant for 'user' or 'admin'.
  // We explicitly block pds_dealer users from these general dashboard/donation paths.
  if (!requiredRole && !allowedRoles && user.role === "pds_dealer") {
    return <Navigate to="/pds-system" replace />;
  }

  return children;
}
