import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export function ProtectedRoute({ children, allowedRoles }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-center">
        <div>
          <p className="font-display text-lg text-text">Access restricted</p>
          <p className="mt-1 text-sm text-text-muted">
            Your role ({user.role}) doesn't have access to this page.
          </p>
        </div>
      </div>
    );
  }

  return children;
}
