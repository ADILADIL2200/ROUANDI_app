import { Navigate } from "react-router-dom";

function RoleRoute({ children, allowedRole }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role"); // ✅ matches what Login saves

  if (!token || role !== allowedRole) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default RoleRoute;