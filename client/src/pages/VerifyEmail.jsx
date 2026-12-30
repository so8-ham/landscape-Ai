import { useState } from "react";
import { CheckCircle2, MailCheck } from "lucide-react";
import useAuth from "../hooks/useAuth.js";
import {
  sendVerificationOtp,
  verifyEmailWithOtp,
} from "../services/authService.js";
import { extractErrorMessage } from "../utils/formatDate.js";
import { InlineSpinner } from "../components/common/Loader.jsx";

const VerifyEmail = () => {
  const { user, refreshUser } = useAuth();
  const [email, setEmail] = useState(user?.email || "");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [devOtpHint, setDevOtpHint] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSendOtp = async () => {
    setLoading(true);
    setError("");
    setMessage("");
    setDevOtpHint("");
    try {
      const res = await sendVerificationOtp({ email });
      if (res?.alreadyVerified) {
        setMessage("Your email address is already verified.");
        if (refreshUser) await refreshUser();
      } else {
        setOtpSent(true);
        setMessage(
          res?.delivered
            ? "A 6-digit verification code has been emailed to you."
            : "Verification code generated. Enter it below to verify your account."
        );
        if (res?.previewOtp) {
          setDevOtpHint(res.previewOtp);
        }
      }
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to send verification code."));
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await verifyEmailWithOtp({ email, otp });
      setMessage("Email verified successfully.");
      setOtp("");
      setOtpSent(false);
      if (refreshUser) await refreshUser();
    } catch (err) {
      setError(extractErrorMessage(err, "Invalid or expired OTP."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#0F172A]">Email Verification</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Verify your email address with a 6-digit one-time passcode (OTP).
        </p>
      </div>

      <div className="rounded-lg border border-[#E5E7EB] bg-white p-6">
        {user?.isVerified ? (
          <div className="flex items-start gap-3 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] p-4">
            <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-[#15803D]" />
            <div>
              <p className="text-sm font-semibold text-[#15803D]">
                Email Verified
              </p>
              <p className="mt-0.5 text-xs text-[#166534]">
                {user.email} is verified and ready for security alerts and
                password recovery.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-3.5">
              <MailCheck size={18} className="mt-0.5 shrink-0 text-[#0F766E]" />
              <div className="text-xs text-[#475569]">
                Your account email is currently <strong>unverified</strong>.
                Request a 6-digit OTP below to confirm ownership.
              </div>
            </div>

            {error && (
              <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#DC2626]">
                {error}
              </div>
            )}

            {message && (
              <div className="rounded-md border border-[#99F6E4] bg-[#F0FDFA] px-3.5 py-2.5 text-xs text-[#0F766E]">
                {message}
              </div>
            )}

            {devOtpHint && (
              <div className="rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-xs text-[#B45309]">
                Development mode (SMTP not configured): Your OTP is{" "}
                <span className="font-mono-id font-bold">{devOtpHint}</span>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#334155]">
                Account Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={Boolean(user?.email)}
                className="min-h-[42px] w-full rounded-md border border-[#D1D5DB] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A]"
              />
            </div>

            {!otpSent ? (
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={loading || !email}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md bg-[#0F766E] px-4 py-2 text-sm font-medium text-white hover:bg-[#115E59] disabled:opacity-60"
              >
                {loading && <InlineSpinner size={16} />}
                <span>{loading ? "Sending..." : "Send Verification OTP"}</span>
              </button>
            ) : (
              <form onSubmit={handleVerify} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#334155]">
                    6-Digit OTP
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
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-md bg-[#0F766E] px-4 py-2 text-sm font-medium text-white hover:bg-[#115E59] disabled:opacity-60"
                  >
                    {loading && <InlineSpinner size={16} />}
                    <span>Verify Email</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={loading}
                    className="rounded-md border border-[#D1D5DB] bg-white px-4 py-2 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC]"
                  >
                    Resend
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
