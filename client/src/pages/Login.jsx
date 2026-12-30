import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import useAuth from "../hooks/useAuth.js";
import {
  extractErrorMessage,
  extractFieldErrors,
} from "../utils/formatDate.js";
import { InlineSpinner } from "../components/common/Loader.jsx";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/dashboard";

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setFieldErrors({});
    try {
      const loggedInUser = await login(form);
      const isAdmin =
        loggedInUser?.role === "ADMIN" ||
        loggedInUser?.role === "SUPER_ADMIN";
      const target =
        location.state?.from?.pathname ||
        (isAdmin ? "/admin/dashboard" : "/dashboard");
      navigate(target, { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to sign in."));
      setFieldErrors(extractFieldErrors(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-[#F7F7F5] lg:grid-cols-12">
      <div className="hidden flex-col justify-between border-r border-[#E5E7EB] bg-white p-10 lg:col-span-5 lg:flex">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0F766E] text-white">
            <ShieldCheck size={17} strokeWidth={1.75} />
          </span>
          <span className="text-sm font-semibold text-[#0F172A]">
            PropertyGuard AI
          </span>
        </Link>

        <div className="max-w-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
            Verify Before You Invest
          </p>
          <h2 className="mt-2 text-2xl font-bold text-[#0F172A]">
            Structured property document review in one workspace.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#475569]">
            Review sale deeds, encumbrance records, and revenue identifiers with
            clear page-level citations and explainable risk flags.
          </p>
        </div>

        <p className="text-xs text-[#64748B]">
          Preliminary decision-support tool for Indian real-estate records.
        </p>
      </div>

      <div className="flex items-center justify-center px-4 py-12 sm:px-6 lg:col-span-7">
        <div className="w-full max-w-md rounded-lg border border-[#E5E7EB] bg-white p-6 sm:p-8">
          <div className="mb-6">
            <Link
              to="/"
              className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-[#0F766E] lg:hidden"
            >
              <ShieldCheck size={15} strokeWidth={1.75} />
              <span>PropertyGuard AI</span>
            </Link>
            <h1 className="text-xl font-bold text-[#0F172A]">
              Sign in to your account
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              Enter your email and password to access your dossiers.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#DC2626]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#334155]">
                Email Address
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@company.com"
                className="min-h-[42px] w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-[#DC2626]">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-xs font-medium text-[#334155]">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-[#0F766E] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder="Enter your password"
                  className="min-h-[42px] w-full rounded-md border border-[#D1D5DB] px-3 py-2 pr-10 text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-[#64748B] hover:text-[#0F172A]"
                >
                  {showPassword ? (
                    <EyeOff size={16} strokeWidth={1.5} />
                  ) : (
                    <Eye size={16} strokeWidth={1.5} />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-[#DC2626]">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#0F766E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#115E59] disabled:opacity-60"
            >
              {loading && <InlineSpinner size={16} />}
              <span>{loading ? "Signing in..." : "Sign In"}</span>
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#475569]">
            Do not have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-[#0F766E] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
