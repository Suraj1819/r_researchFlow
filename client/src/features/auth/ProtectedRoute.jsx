import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, loading, role } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed inset-0 z-[9999] flex items-center justify-center bg-white dark:bg-[#09090b]"
      >
        <div className="relative flex h-24 w-24 items-center justify-center">

          {/* Background ring */}
          <div className="absolute inset-0 rounded-full border-2 border-zinc-200 dark:border-zinc-800" />

          {/* Animated loading ring */}
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-violet-600 border-r-violet-400 motion-safe:animate-spin" />

          {/* ResearchFlow Logo */}
          <div className="flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-full bg-white">
            <img
              src="/researchFlow3.png"
              alt="Research Flow"
              className="h-full w-full rounded-full object-contain"
              draggable={false}
            />
          </div>

          <span className="sr-only">
            Loading Research Flow Workspace...
          </span>

        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  if (!role) {
    return (
      <div role="alert" className="p-6 text-center">
        Unable to load your account profile.
        Please reload or sign in again.
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    if (role === 'faculty' || role === 'reviewer') {
      return <Navigate to="/faculty/dashboard" replace />;
    }

    if (role === 'admin' || role === 'coordinator') {
      return <Navigate to="/admin/dashboard" replace />;
    }

    return <Navigate to="/app/dashboard" replace />;
  }

  return children;
}