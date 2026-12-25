import { Navigate, useLocation } from "react-router-dom";
import { LoadingState } from "../../../components/common/LoadingState";
import { useAuth } from "../hooks/useAuth";

export function RequireAuth({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingState label="Checking your account…" />;
  }

  if (!isAuthenticated) {
    return <Navigate replace state={{ from: location }} to="/login" />;
  }

  return children;
}
