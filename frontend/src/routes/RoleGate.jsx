import { Navigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export default function RoleGate({
  roles = [],
  children,
  fallbackPath = "/unauthorized",
}) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!roles.includes(user.role)) {
    return <Navigate to={fallbackPath} replace />;
  }

  return children;
}
