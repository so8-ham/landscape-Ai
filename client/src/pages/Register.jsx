import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, Eye, EyeOff, ShieldCheck } from "lucide-react";
import useAuth from "../hooks/useAuth.js";
import {
  extractErrorMessage,
  extractFieldErrors,
} from "../utils/formatDate.js";
import { InlineSpinner } from "../components/common/Loader.jsx";
import ThemeToggle from "../components/common/ThemeToggle.jsx";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    accountType: "INDIVIDUAL",
    businessName: "",
    role: "USER",
  });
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
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        accountType: form.accountType,
        ...(form.phone ? { phone: form.phone } : {}),
        ...(form.accountType === "BUSINESS"
          ? { businessName: form.businessName, role: form.role }
          : {}),
      };
      const registeredUser = await register(payload);
      const isAdmin =
        registeredUser?.role === "ADMIN" ||
        registeredUser?.role === "SUPER_ADMIN";
      navigate(isAdmin ? "/admin/dashboard" : "/dashboard", { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, "Registration failed."));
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
            to="/login"
            className="inline-flex h-10 items-center rounded-full border border-[#111111]/25 bg-white px-5 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111]"
          >
            Login
          </Link>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:py-10">
        {/* Left Editorial Pitch */}
        <div className="hidden lg:col-span-5 lg:block">
          <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
            Individual & Business Accounts
          </p>
          <h1 className="mt-3 text-4xl font-bold leading-[1.1] tracking-tight text-[#111111]">
            Start verifying
            <br />
            <span className="text-[#438D93]">with confidence.</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#555555]">
            Built for homebuyers, property owners, consultants, and real-estate
            firms running preliminary title and encumbrance reviews.
          </p>

          <ul className="mt-7 space-y-3 text-sm text-[#333333]">
            {[
              "Private encrypted Cloudinary document storage",
              "OCR & structured AI field extraction",
              "Explainable risk scores with page citations",
              "Downloadable due diligence PDF reports",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2
                  size={17}
                  className="mt-0.5 shrink-0 text-[#438D93]"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Registration Card */}
        <div className="mx-auto w-full max-w-lg lg:col-span-7">
          <div className="rounded-3xl border border-[#E6DFD5] bg-white p-7 shadow-sm sm:p-9">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#111111]">
                Create your account
              </h2>
              <p className="mt-1 text-sm text-[#666666]">
                Set up an individual or business workspace in under a minute.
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
                  Account Type
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { value: "INDIVIDUAL", label: "Individual" },
                    { value: "BUSINESS", label: "Business" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        setForm({ ...form, accountType: opt.value })
                      }
                      className={`h-11 rounded-full border text-xs font-semibold transition-colors ${
                        form.accountType === opt.value
                          ? "border-[#111111] bg-[#111111] text-white"
                          : "border-[#D8D0C5] bg-[#FAF7F2] text-[#444444] hover:border-[#111111]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-[11px] text-[#666666]">
                  {form.accountType === "INDIVIDUAL"
                    ? "Individual accounts sign in directly as Main Admin."
                    : "Choose your Business workspace role below."}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#333333]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Rohan Chatterjee"
                    className="min-h-[44px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/50 px-3.5 text-sm focus:border-[#438D93] focus:bg-white focus:outline-none"
                  />
                  {fieldErrors.name && (
                    <p className="mt-1 text-xs text-[#DC2626]">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#333333]">
                    Phone <span className="font-normal text-[#888888]">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 9876543210"
                    className="min-h-[44px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/50 px-3.5 text-sm focus:border-[#438D93] focus:bg-white focus:outline-none"
                  />
                  {fieldErrors.phone && (
                    <p className="mt-1 text-xs text-[#DC2626]">
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>
              </div>

              {form.accountType === "BUSINESS" && (
                <>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#333333]">
                      Business / Firm Name
                    </label>
                    <input
                      type="text"
                      required
                      value={form.businessName}
                      onChange={(e) =>
                        setForm({ ...form, businessName: e.target.value })
                      }
                      placeholder="Meridian Property Advisors"
                      className="min-h-[44px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/50 px-3.5 text-sm focus:border-[#438D93] focus:bg-white focus:outline-none"
                    />
                    {fieldErrors.businessName && (
                      <p className="mt-1 text-xs text-[#DC2626]">
                        {fieldErrors.businessName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#333333]">
                      Business Account Role
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { value: "USER", label: "Normal User" },
                        { value: "ADMIN", label: "Main Admin" },
                        { value: "SUPER_ADMIN", label: "Super Admin" },
                      ].map((r) => (
                        <button
                          key={r.value}
                          type="button"
                          onClick={() => setForm({ ...form, role: r.value })}
                          className={`h-9 rounded-full border px-2 text-xs font-medium transition-colors ${
                            form.role === r.value
                              ? "border-[#438D93] bg-[#EAF4F4] text-[#438D93]"
                              : "border-[#D8D0C5] bg-white text-[#555555] hover:border-[#111111]"
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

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
                  className="min-h-[44px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/50 px-3.5 text-sm focus:border-[#438D93] focus:bg-white focus:outline-none"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-[#DC2626]">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#333333]">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    placeholder="Minimum 6 characters"
                    className="min-h-[44px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/50 px-3.5 pr-11 text-sm focus:border-[#438D93] focus:bg-white focus:outline-none"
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
                <span>{loading ? "Creating account..." : "Create Account"}</span>
                {!loading && <ArrowRight size={15} />}
              </button>
            </form>

            <div className="mt-6 border-t border-[#F0EAE2] pt-5 text-center text-xs text-[#666666]">
              Already registered?{" "}
              <Link
                to="/login"
                className="font-semibold text-[#111111] hover:text-[#438D93]"
              >
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Register;
