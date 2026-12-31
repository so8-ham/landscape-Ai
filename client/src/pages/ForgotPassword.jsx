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
  const [step, setStep] = useState("request");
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
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF7F2] px-4 py-12 text-[#111111]">
      <div className="w-full max-w-md rounded-3xl border border-[#E6DFD5] bg-white p-7 shadow-sm sm:p-9">
        <Link to="/" className="mb-6 flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#438D93] text-white">
            <ShieldCheck size={19} strokeWidth={2} />
          </span>
          <div>
            <span className="block text-base font-bold text-[#111111]">
              PropertyGuard AI<span className="text-[#438D93]">.</span>
            </span>
            <span className="block text-[11px] text-[#666666]">
              Password Recovery
            </span>
          </div>
        </Link>

        {step === "done" ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]">
              <CheckCircle2 size={24} />
            </div>
            <h1 className="text-xl font-bold text-[#111111]">
              Password reset complete
            </h1>
            <p className="text-sm text-[#555555]">
              Your password has been updated. Sign in with your new credentials.
            </p>
            <Link
              to="/login"
              className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[#111111] px-6 text-sm font-medium text-white hover:bg-[#2A2A2A]"
            >
              Back to Sign In
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-[#111111]">
              {step === "request" ? "Forgot password?" : "Enter reset code"}
            </h1>
            <p className="mt-1 text-sm text-[#666666]">
              {step === "request"
                ? "Enter your email to receive a 6-digit password reset OTP."
                : `Enter the 6-digit code for ${email} and choose a new password.`}
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-xs font-medium text-[#DC2626]">
                {error}
              </div>
            )}

            {message && (
              <div className="mt-4 rounded-xl border border-[#BFE0E3] bg-[#EAF4F4] px-4 py-2.5 text-xs text-[#2E6B70]">
                {message}
              </div>
            )}

            {devOtpHint && (
              <div className="mt-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-2.5 text-xs text-[#B45309]">
                Development mode (SMTP not set): OTP is{" "}
                <span className="font-mono-id font-bold">{devOtpHint}</span>
              </div>
            )}

            {step === "request" ? (
              <form onSubmit={handleRequestOtp} className="mt-5 space-y-4">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="min-h-[46px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/50 px-4 text-sm focus:border-[#438D93] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-6 text-sm font-medium text-white hover:bg-[#2A2A2A] disabled:opacity-60"
                >
                  {loading && <InlineSpinner size={16} />}
                  <span>{loading ? "Sending..." : "Send Reset Code"}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="mt-5 space-y-4">
                <input
                  type="text"
                  required
                  maxLength={6}
                  pattern="\d{6}"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="6-digit OTP"
                  className="font-mono-id min-h-[46px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/50 px-4 text-sm tracking-widest focus:border-[#438D93] focus:bg-white focus:outline-none"
                />
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New password (min 6 chars)"
                    className="min-h-[46px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/50 px-4 pr-11 text-sm focus:border-[#438D93] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 flex items-center px-3.5 text-[#666666]"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-6 text-sm font-medium text-white hover:bg-[#2A2A2A] disabled:opacity-60"
                >
                  {loading && <InlineSpinner size={16} />}
                  <span>{loading ? "Resetting..." : "Reset Password"}</span>
                </button>
              </form>
            )}

            <div className="mt-6 text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#555555] hover:text-[#438D93]"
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
