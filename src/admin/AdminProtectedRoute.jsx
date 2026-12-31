import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function AdminProtectedRoute({ children }) {
  const { admin, user, loading } = useAuth();

  // Wait for backend session verification
  if (loading) {
    return <div>Checking admin session...</div>;
  }

  // Customer cannot access admin pages
  if (user) {
    return <Navigate to="/" replace />;
  }

  // Unauthenticated visitor goes to admin login
  if (!admin) {
    return <Navigate to="/login?role=admin" replace />;
  }

  return children;
}

export default AdminProtectedRoute;