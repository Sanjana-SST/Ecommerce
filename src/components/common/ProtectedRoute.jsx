
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

function ProtectedRoute({ children }) {
  const { user, admin, loading } = useAuth();

  if (loading) {
    return <div>Checking customer session...</div>;
  }

  if (!user || admin) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
