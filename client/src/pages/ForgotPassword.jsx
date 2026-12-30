import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, ShieldCheck } from "lucide-react";
import {
  forgotPasswordRequest,
  resetPasswordWithOtp,
} from "../services/authService.js";
import { extractErrorMessage } from "../utils/formatDate.js";
import { InlineSpinner } from "../components/common/Loader.jsx";

const ForgotPassword = () => {
  const [step, setStep] = useState("request"); // request | reset | done
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [devOtpHint, setDevOtpHint] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    setDevOtpHint("");
    try {
      const res = await forgotPasswordRequest({ email });
      setMessage(
        res?.delivered
          ? "A 6-digit password reset code has been sent to your email."
          : "Reset code generated. Enter the 6-digit OTP below to set a new password."
      );
      if (res?.previewOtp) {
        setDevOtpHint(res.previewOtp);
      }
      setStep("reset");
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to send reset code."));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await resetPasswordWithOtp({ email, otp, newPassword });
      setStep("done");
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to reset password."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F7F5] px-4 py-12">
      <div className="w-full max-w-md rounded-lg border border-[#E5E7EB] bg-white p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0F766E] text-white">
            <ShieldCheck size={17} strokeWidth={1.75} />
          </span>
          <div>
            <span className="block text-sm font-semibold text-[#0F172A]">
              PropertyGuard AI
            </span>
            <span className="block text-[11px] text-[#64748B]">
              Password Recovery
            </span>
          </div>
        </div>

        {step === "done" ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]">
              <CheckCircle2 size={24} />
            </div>
            <h1 className="text-lg font-bold text-[#0F172A]">
              Password reset complete
            </h1>
            <p className="text-sm text-[#475569]">
              Your password has been updated. You can now sign in with your new
              credentials.
            </p>
            <Link
              to="/login"
              className="inline-flex min-h-[42px] w-full items-center justify-center rounded-md bg-[#0F766E] px-4 py-2 text-sm font-medium text-white hover:bg-[#115E59]"
            >
              Back to Sign In
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-xl font-bold text-[#0F172A]">
              {step === "request" ? "Forgot your password?" : "Enter reset code"}
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              {step === "request"
                ? "Enter your account email and we will generate a 6-digit reset OTP."
                : `Enter the 6-digit code for ${email} and choose a new password.`}
            </p>

            {error && (
              <div className="mt-4 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#DC2626]">
                {error}
              </div>
            )}

            {message && (
              <div className="mt-4 rounded-md border border-[#99F6E4] bg-[#F0FDFA] px-3.5 py-2.5 text-xs text-[#0F766E]">
                {message}
              </div>
            )}

            {devOtpHint && (
              <div className="mt-3 rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-xs text-[#B45309]">
                Development mode (SMTP not configured): Your OTP is{" "}
                <span className="font-mono-id font-bold">{devOtpHint}</span>
              </div>
            )}

            {step === "request" ? (
              <form onSubmit={handleRequestOtp} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#334155]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="min-h-[42px] w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md bg-[#0F766E] px-4 py-2 text-sm font-medium text-white hover:bg-[#115E59] disabled:opacity-60"
                >
                  {loading && <InlineSpinner size={16} />}
                  <span>{loading ? "Sending..." : "Send Reset Code"}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#334155]">
                    6-Digit OTP Code
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    pattern="\d{6}"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="font-mono-id min-h-[42px] w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm tracking-widest text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#334155]">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="min-h-[42px] w-full rounded-md border border-[#D1D5DB] px-3 py-2 pr-10 text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-[#64748B]"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md bg-[#0F766E] px-4 py-2 text-sm font-medium text-white hover:bg-[#115E59] disabled:opacity-60"
                >
                  {loading && <InlineSpinner size={16} />}
                  <span>{loading ? "Resetting..." : "Reset Password"}</span>
                </button>
              </form>
            )}

            <div className="mt-6 text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F766E]"
              >
                <ArrowLeft size={14} />
                <span>Back to Sign In</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
