import nodemailer from "nodemailer";

let transporter = null;
let cachedKey = "";

export const getEmailConfig = () => {
  const host = (process.env.SMTP_HOST || "").trim();
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = (process.env.SMTP_USER || "").trim();
  const pass = (process.env.SMTP_PASS || "").trim();
  const from = (process.env.SMTP_FROM || user || "no-reply@propertyguard.ai").trim();

  return {
    configured: Boolean(host && user && pass),
    host,
    port,
    user,
    pass,
    from,
  };
};

const getTransporter = () => {
  const cfg = getEmailConfig();
  if (!cfg.configured) return null;

  const key = `${cfg.host}:${cfg.port}:${cfg.user}`;
  if (!transporter || cachedKey !== key) {
    transporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.port === 465,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: {
        user: cfg.user,
        pass: cfg.pass,
      },
    });
    cachedKey = key;
  }

  return transporter;
};

/**
 * Sends a 6-digit OTP email via SMTP if configured.
 * In development (when SMTP is not configured), returns { delivered: false, previewOtp }
 * ONLY when NODE_ENV !== "production" so local testing works safely.
 */
export const sendOtpEmail = async ({ to, subject, heading, otp, expiryMinutes = 10 }) => {
  const cfg = getEmailConfig();
  const mailer = getTransporter();

  const textBody = `${heading}\n\nYour PropertyGuard AI verification code is: ${otp}\n\nThis code expires in ${expiryMinutes} minutes. If you did not request this code, you can safely ignore this email.`;
  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#F7F7F5; padding:24px;">
      <div style="max-width:480px; margin:0 auto; background:#FFFFFF; border:1px solid #E5E7EB; border-radius:8px; padding:28px;">
        <div style="font-size:16px; font-weight:700; color:#0F172A; margin-bottom:6px;">PropertyGuard AI</div>
        <div style="font-size:12px; color:#64748B; margin-bottom:20px;">Verify Before You Invest.</div>
        <h2 style="font-size:18px; color:#0F172A; margin:0 0 12px 0;">${heading}</h2>
        <p style="font-size:14px; color:#475569; margin:0 0 18px 0;">Use the 6-digit code below to continue:</p>
        <div style="font-family:monospace; font-size:28px; letter-spacing:6px; font-weight:700; color:#0F766E; background:#F0FDFA; border:1px solid #99F6E4; border-radius:6px; padding:14px; text-align:center;">
          ${otp}
        </div>
        <p style="font-size:12px; color:#64748B; margin:18px 0 0 0;">
          This code expires in <strong>${expiryMinutes} minutes</strong>. Never share this code with anyone.
        </p>
      </div>
    </div>
  `;

  if (!mailer) {
    const isProd = process.env.NODE_ENV === "production";
    if (!isProd) {
      console.log(`[DEV EMAIL FALLBACK] To: ${to} | Subject: ${subject} | OTP: ${otp}`);
      return {
        delivered: false,
        mode: "DEV_CONSOLE",
        previewOtp: otp,
      };
    }

    console.warn(`[EMAIL] SMTP not configured in production. Unable to email ${to}.`);
    return {
      delivered: false,
      mode: "SMTP_NOT_CONFIGURED",
    };
  }

  try {
    await mailer.sendMail({
      from: cfg.from,
      to,
      subject,
      text: textBody,
      html: htmlBody,
    });
  } catch (err) {
    console.error(
      `[EMAIL] SMTP sendMail failed for ${to}: ${err.code || ""} ${err.responseCode || ""} ${err.message}`
    );
    const mailError = new Error(
      `Failed to send OTP email (${err.code || "SMTP_ERROR"}). Check SMTP settings or network connectivity.`
    );
    mailError.statusCode = 502;
    throw mailError;
  }

  return {
    delivered: true,
    mode: "SMTP",
  };
};
