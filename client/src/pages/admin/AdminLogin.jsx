import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { adminLoginApi } from "../../services/adminService.js";
import { TOKEN_STORAGE_KEY } from "../../services/api.js";
import useAuth from "../../hooks/useAuth.js";
import { extractErrorMessage } from "../../utils/formatDate.js";
import { InlineSpinner } from "../../components/common/Loader.jsx";

const AdminLogin = () => {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/admin/dashboard";

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await adminLoginApi(form);
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      await refreshUser();
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, "Administrator login failed."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F7F5] px-4 py-12">
      <div className="w-full max-w-md rounded-lg border border-[#E5E7EB] bg-white p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#0F766E] text-white">
            <ShieldCheck size={18} strokeWidth={1.75} />
          </span>
          <div>
            <h1 className="text-lg font-bold text-[#0F172A]">
              PropertyGuard Admin Console
            </h1>
            <p className="text-xs text-[#64748B]">
              Authorized platform administrators only
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#DC2626]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              Admin Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="admin@propertyguard.in"
              className="min-h-[42px] w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Enter administrator password"
                className="min-h-[42px] w-full rounded-md border border-[#D1D5DB] px-3 py-2 pr-10 text-sm focus:border-[#0F766E] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-[#64748B] hover:text-[#0F172A]"
              >
                {showPassword ? (
                  <EyeOff size={16} strokeWidth={1.5} />
                ) : (
                  <Eye size={16} strokeWidth={1.5} />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#0F766E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#115E59] disabled:opacity-60"
          >
            {loading ? (
              <InlineSpinner size={16} />
            ) : (
              <Lock size={15} strokeWidth={1.75} />
            )}
            <span>{loading ? "Authenticating..." : "Sign In to Admin"}</span>
          </button>
        </form>

        <div className="mt-6 border-t border-[#E5E7EB] pt-4 text-center">
          <Link
            to="/login"
            className="text-xs font-medium text-[#475569] hover:text-[#0F766E]"
          >
            Standard User Sign In →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
