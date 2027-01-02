import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, ShieldCheck } from "lucide-react";
import useAuth from "../hooks/useAuth.js";
import {
  extractErrorMessage,
  extractFieldErrors,
} from "../utils/formatDate.js";
import { InlineSpinner } from "../components/common/Loader.jsx";
import ThemeToggle from "../components/common/ThemeToggle.jsx";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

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
    <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#111111]">
      {/* Minimal Editorial Top Bar */}
      <header className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#438D93] text-white">
            <ShieldCheck size={19} strokeWidth={2} />
          </span>
          <span className="text-lg font-bold tracking-tight text-[#111111]">
            PropertyGuard AI<span className="text-[#438D93]">.</span>
          </span>
        </Link>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link
            to="/register"
            className="inline-flex h-10 items-center rounded-full border border-[#111111]/25 bg-white px-5 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111]"
          >
            Create Account
          </Link>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:py-12">
        {/* Left Editorial Pitch */}
        <div className="hidden lg:col-span-6 lg:block">
          <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
            Verify Before You Invest
          </p>
          <h1 className="mt-3 text-4xl font-bold leading-[1.1] tracking-tight text-[#111111] xl:text-5xl">
            Welcome back,
            <br />
            <span className="text-[#438D93]">ready to review?</span>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-[#555555]">
            Sign in to access your property dossiers, OCR extractions,
            cross-document risk flags, and downloadable PDF due diligence
            reports.
          </p>

          <div className="mt-8 grid max-w-md grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#E6DFD5] bg-white p-4">
              <p className="text-xl font-bold text-[#111111]">12+</p>
              <p className="mt-0.5 text-xs text-[#666666]">
                Indian document types
              </p>
            </div>
            <div className="rounded-2xl border border-[#E6DFD5] bg-white p-4">
              <p className="text-xl font-bold text-[#438D93]">Private</p>
              <p className="mt-0.5 text-xs text-[#666666]">
                Signed cloud storage
              </p>
            </div>
          </div>
        </div>

        {/* Right Sign-In Card */}
        <div className="mx-auto w-full max-w-md lg:col-span-6">
          <div className="rounded-3xl border border-[#E6DFD5] bg-white p-7 shadow-sm sm:p-9">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#111111]">Sign in</h2>
              <p className="mt-1 text-sm text-[#666666]">
                Enter your email and password to continue.
              </p>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#DC2626]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#333333]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@company.com"
                  className="min-h-[46px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/50 px-4 py-2 text-sm text-[#111111] focus:border-[#438D93] focus:bg-white focus:outline-none"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-[#DC2626]">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="block text-xs font-semibold text-[#333333]">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium text-[#438D93] hover:underline"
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
                    className="min-h-[46px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/50 px-4 py-2 pr-11 text-sm text-[#111111] focus:border-[#438D93] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 flex items-center px-3.5 text-[#666666] hover:text-[#111111]"
                  >
                    {showPassword ? (
                      <EyeOff size={16} strokeWidth={1.6} />
                    ) : (
                      <Eye size={16} strokeWidth={1.6} />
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
                className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-6 text-sm font-medium text-white transition-colors hover:bg-[#2A2A2A] disabled:opacity-60"
              >
                {loading && <InlineSpinner size={16} />}
                <span>{loading ? "Signing in..." : "Sign In"}</span>
                {!loading && <ArrowRight size={15} />}
              </button>
            </form>

            <div className="mt-6 border-t border-[#F0EAE2] pt-5 text-center text-xs text-[#666666]">
              Do not have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-[#111111] hover:text-[#438D93]"
              >
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Login;
