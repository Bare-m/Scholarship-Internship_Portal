import { Navigate, Outlet, useLocation } from "react-router-dom";
import LoadingState from "../components/LoadingState";
import useAuth from "../hooks/useAuth";

function ProtectedRoute({ children }) {
  const { user, isLoading, sessionError, refreshSession } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingState message="Checking your session..." />;
  }

  if (sessionError) {
    return (
      <main className="feedback-state" role="alert">
        <p>{sessionError}</p>
        <button type="button" onClick={refreshSession}>
          Retry
        </button>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children || <Outlet />;
}

export default ProtectedRoute;
