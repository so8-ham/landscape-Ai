import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import useAuth from "../hooks/useAuth.js";
import {
  extractErrorMessage,
  extractFieldErrors,
} from "../utils/formatDate.js";
import { InlineSpinner } from "../components/common/Loader.jsx";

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
            Individual & Business Accounts
          </p>
          <h2 className="mt-2 text-2xl font-bold text-[#0F172A]">
            Organize and audit property records with clarity.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#475569]">
            Built for homebuyers, property owners, consultants, and real-estate
            firms conducting preliminary title and encumbrance reviews.
          </p>
        </div>

        <p className="text-xs text-[#64748B]">
          Documents are stored privately and accessed only by the property owner.
        </p>
      </div>

      <div className="flex items-center justify-center px-4 py-10 sm:px-6 lg:col-span-7">
        <div className="w-full max-w-md rounded-lg border border-[#E5E7EB] bg-white p-6 sm:p-8">
          <div className="mb-5">
            <Link
              to="/"
              className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-[#0F766E] lg:hidden"
            >
              <ShieldCheck size={15} strokeWidth={1.75} />
              <span>PropertyGuard AI</span>
            </Link>
            <h1 className="text-xl font-bold text-[#0F172A]">
              Create your account
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              Set up an individual or consultancy workspace.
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
                Account Type
              </label>
              <div className="grid grid-cols-2 gap-2">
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
                    className={`min-h-[40px] rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                      form.accountType === opt.value
                        ? "border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]"
                        : "border-[#D1D5DB] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-[11px] text-[#64748B]">
                {form.accountType === "INDIVIDUAL"
                  ? "Individual accounts sign in directly as Main Admin."
                  : "Choose your Business workspace role below."}
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#334155]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Rohan Chatterjee"
                className="min-h-[42px] w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
              />
              {fieldErrors.name && (
                <p className="mt-1 text-xs text-[#DC2626]">{fieldErrors.name}</p>
              )}
            </div>

            {form.accountType === "BUSINESS" && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#334155]">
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
                    className="min-h-[42px] w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
                  />
                  {fieldErrors.businessName && (
                    <p className="mt-1 text-xs text-[#DC2626]">
                      {fieldErrors.businessName}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#334155]">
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
                        className={`min-h-[38px] rounded-md border px-2 py-1.5 text-xs font-medium transition-colors ${
                          form.role === r.value
                            ? "border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]"
                            : "border-[#D1D5DB] bg-white text-[#475569] hover:bg-[#F8FAFC]"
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
                className="min-h-[42px] w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-[#DC2626]">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#334155]">
                Phone Number <span className="text-[#64748B]">(Optional)</span>
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 9876543210"
                className="min-h-[42px] w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
              />
              {fieldErrors.phone && (
                <p className="mt-1 text-xs text-[#DC2626]">{fieldErrors.phone}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#334155]">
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
                  className="min-h-[42px] w-full rounded-md border border-[#D1D5DB] px-3 py-2 pr-10 text-sm focus:border-[#0F766E] focus:outline-none"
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
              <span>{loading ? "Creating account..." : "Create Account"}</span>
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#475569]">
            Already registered?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#0F766E] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
