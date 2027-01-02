import { useEffect, useState } from "react";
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

  useEffect(() => {
    if (user?.email) {
      setEmail(user.email);
    }
  }, [user?.email]);

  const handleSendOtp = async () => {
    setLoading(true);
    setError("");
    setMessage("");
    setDevOtpHint("");
    try {
      const res = await sendVerificationOtp({ email: email.trim() });
      if (res?.alreadyVerified) {
        setMessage("Your email address is already verified.");
        if (refreshUser) await refreshUser();
      } else if (res?.delivered) {
        setOtpSent(true);
        setMessage(
          `A 6-digit verification code has been sent to ${email}. Check your inbox and Spam folder.`
        );
      } else if (res?.previewOtp) {
        setOtpSent(true);
        setDevOtpHint(res.previewOtp);
        setMessage("Development mode: enter the preview OTP below.");
      } else {
        setOtpSent(false);
        setError(
          "Email delivery is not configured on the server yet (missing SMTP variables on Render)."
        );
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
      await verifyEmailWithOtp({ email: email.trim(), otp: otp.trim() });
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
        <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
          Account Security
        </p>
        <h1 className="mt-1.5 text-2xl font-bold text-[#111111]">
          Email <span className="text-[#438D93]">Verification.</span>
        </h1>
        <p className="mt-1 text-sm text-[#555555]">
          Verify your email address with a 6-digit one-time passcode (OTP).
        </p>
      </div>

      <div className="rounded-3xl border border-[#E6DFD5] bg-white p-7 shadow-xs">
        {user?.isVerified ? (
          <div className="flex items-start gap-3 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-4">
            <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-[#15803D]" />
            <div>
              <p className="text-sm font-bold text-[#15803D]">Email Verified</p>
              <p className="mt-0.5 text-xs text-[#166534]">
                {user.email} is verified and ready for security alerts and
                password recovery.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-2xl border border-[#E6DFD5] bg-[#FAF7F2] p-4">
              <MailCheck size={18} className="mt-0.5 shrink-0 text-[#438D93]" />
              <div className="text-xs text-[#444444]">
                Your account email is currently <strong>unverified</strong>.
                Request a 6-digit OTP below to confirm ownership.
              </div>
            </div>

            {error && (
              <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#DC2626]">
                {error}
              </div>
            )}

            {message && (
              <div className="rounded-2xl border border-[#BFE0E3] bg-[#EAF4F4] px-4 py-3 text-xs font-medium text-[#2E6B70]">
                {message}
              </div>
            )}

            {devOtpHint && (
              <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs text-[#B45309]">
                Development mode (SMTP not configured): Your OTP is{" "}
                <span className="font-mono-id font-bold">{devOtpHint}</span>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#333333]">
                Account Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={Boolean(user?.email)}
                className="min-h-[44px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2] px-4 py-2 text-sm text-[#111111]"
              />
            </div>

            {!otpSent ? (
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={loading || !email}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-5 text-sm font-medium text-white hover:bg-[#2A2A2A] disabled:opacity-60"
              >
                {loading && <InlineSpinner size={16} />}
                <span>{loading ? "Sending..." : "Send Verification OTP"}</span>
              </button>
            ) : (
              <form onSubmit={handleVerify} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#333333]">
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
                    className="font-mono-id min-h-[46px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/60 px-4 py-2 text-sm tracking-widest text-[#111111] focus:border-[#438D93] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="flex gap-2.5">
                  <button
                    type="submit"
                    disabled={loading || otp.length !== 6}
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#111111] px-5 text-sm font-medium text-white hover:bg-[#2A2A2A] disabled:opacity-60"
                  >
                    {loading && <InlineSpinner size={16} />}
                    <span>Verify Email</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={loading}
                    className="rounded-full border border-[#D8D0C5] bg-white px-5 text-xs font-medium text-[#333333] hover:border-[#111111]"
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
