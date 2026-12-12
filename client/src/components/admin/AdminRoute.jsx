import { Link, Navigate, useLocation } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import useAuth from "../../hooks/useAuth.js";
import { PageLoader } from "../common/Loader.jsx";

const ADMIN_ROLES = ["ADMIN", "SUPER_ADMIN"];

const AdminRoute = ({ children }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F7F5]">
        <PageLoader label="Verifying administrator privileges..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (!ADMIN_ROLES.includes(user?.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F7F5] px-4">
        <div className="w-full max-w-md rounded-lg border border-[#E5E7EB] bg-white p-6 text-center">
          <ShieldAlert
            size={28}
            strokeWidth={1.6}
            className="mx-auto text-[#DC2626]"
          />
          <h1 className="mt-3 text-base font-bold text-[#0F172A]">
            Administrator Access Required
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
            Your account ({user?.email}) does not have administrator permissions
            to view the PropertyGuard Admin Console.
          </p>
          <div className="mt-5 flex justify-center gap-2.5">
            <Link
              to="/dashboard"
              className="rounded-md bg-[#0F766E] px-4 py-2 text-xs font-medium text-white hover:bg-[#115E59]"
            >
              Return to User Workspace
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
};

export default AdminRoute;
