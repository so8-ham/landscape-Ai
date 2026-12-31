import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import useAuth from "../../hooks/useAuth.js";
import { extractErrorMessage } from "../../utils/formatDate.js";
import { InlineSpinner } from "../../components/common/Loader.jsx";

const AdminLogin = () => {
  const { adminLogin } = useAuth();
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
      await adminLogin(form);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, "Administrator login failed."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] px-4 py-12 text-[#111111]">
      <div className="w-full max-w-md rounded-3xl border border-[#E6DFD5] bg-white p-7 shadow-sm sm:p-9">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#438D93] text-white">
            <ShieldCheck size={20} strokeWidth={2} />
          </span>
          <div>
            <h1 className="text-lg font-bold text-[#111111]">
              Admin Console<span className="text-[#438D93]">.</span>
            </h1>
            <p className="text-xs text-[#666666]">
              Authorized platform administrators only
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#DC2626]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#333333]">
              Admin Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="admin@propertyguard.in"
              className="min-h-[46px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/50 px-4 text-sm focus:border-[#438D93] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#333333]">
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
                className="min-h-[46px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/50 px-4 pr-11 text-sm focus:border-[#438D93] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 flex items-center px-3.5 text-[#666666] hover:text-[#111111]"
              >
                {showPassword ? (
                  <EyeOff size={16} strokeWidth={1.6} />
                ) : (
                  <Eye size={16} strokeWidth={1.6} />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-6 text-sm font-medium text-white hover:bg-[#2A2A2A] disabled:opacity-60"
          >
            {loading ? (
              <InlineSpinner size={16} />
            ) : (
              <Lock size={15} strokeWidth={1.75} />
            )}
            <span>{loading ? "Authenticating..." : "Sign In to Admin"}</span>
          </button>
        </form>

        <div className="mt-6 border-t border-[#F0EAE2] pt-4 text-center">
          <Link
            to="/login"
            className="text-xs font-medium text-[#555555] hover:text-[#438D93]"
          >
            Standard User Sign In →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
