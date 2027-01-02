import nodemailer from "nodemailer";

let transporter = null;
let cachedKey = "";

export const getEmailConfig = () => {
  const brevoApiKey = (process.env.BREVO_API_KEY || "").trim();
  const resendApiKey = (process.env.RESEND_API_KEY || "").trim();

  const host = (process.env.SMTP_HOST || "").trim();
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = (process.env.SMTP_USER || "").trim();
  const pass = (process.env.SMTP_PASS || "").trim();
  const from = (process.env.SMTP_FROM || user || "no-reply@propertyguard.ai").trim();

  const smtpConfigured = Boolean(host && user && pass);
  const configured = Boolean(brevoApiKey || resendApiKey || smtpConfigured);

  return {
    configured,
    provider: brevoApiKey
      ? "BREVO_API"
      : resendApiKey
      ? "RESEND_API"
      : smtpConfigured
      ? "SMTP"
      : "NONE",
    brevoApiKey,
    resendApiKey,
    smtpConfigured,
    host,
    port,
    user,
    pass,
    from,
  };
};

const parseFromAddress = (rawFrom) => {
  const match = String(rawFrom || "").match(/^(.*?)<([^>]+)>$/);
  if (match) {
    return {
      name: match[1].trim().replace(/^"|"$/g, "") || "PropertyGuard AI",
      email: match[2].trim(),
    };
  }
  return {
    name: "PropertyGuard AI",
    email: String(rawFrom || "no-reply@propertyguard.ai").trim(),
  };
};

const getTransporter = (cfg) => {
  if (!cfg.smtpConfigured) return null;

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

const sendViaBrevo = async ({ apiKey, from, to, subject, textBody, htmlBody }) => {
  const sender = parseFromAddress(from);
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender,
      to: [{ email: to }],
      subject,
      textContent: textBody,
      htmlContent: htmlBody,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    console.error(`[EMAIL][BREVO] HTTP ${response.status}: ${errText}`);
    const err = new Error(
      `Failed to send OTP email via Brevo (HTTP ${response.status}).`
    );
    err.statusCode = 502;
    throw err;
  }

  return { delivered: true, mode: "BREVO_API" };
};

const sendViaResend = async ({ apiKey, from, to, subject, textBody, htmlBody }) => {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      text: textBody,
      html: htmlBody,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    console.error(`[EMAIL][RESEND] HTTP ${response.status}: ${errText}`);
    const err = new Error(
      `Failed to send OTP email via Resend (HTTP ${response.status}).`
    );
    err.statusCode = 502;
    throw err;
  }

  return { delivered: true, mode: "RESEND_API" };
};

/**
 * Sends a 6-digit OTP email.
 * Priority: Brevo HTTPS API -> Resend HTTPS API -> SMTP (works locally; Render free tier blocks port 587/465).
 */
export const sendOtpEmail = async ({ to, subject, heading, otp, expiryMinutes = 10 }) => {
  const cfg = getEmailConfig();

  const textBody = `${heading}\n\nYour PropertyGuard AI verification code is: ${otp}\n\nThis code expires in ${expiryMinutes} minutes. If you did not request this code, you can safely ignore this email.`;
  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#FAF7F2; padding:24px;">
      <div style="max-width:480px; margin:0 auto; background:#FFFFFF; border:1px solid #E6DFD5; border-radius:16px; padding:28px;">
        <div style="font-size:16px; font-weight:700; color:#111111; margin-bottom:4px;">PropertyGuard AI<span style="color:#438D93;">.</span></div>
        <div style="font-size:12px; color:#666666; margin-bottom:20px;">Verify Before You Invest.</div>
        <h2 style="font-size:18px; color:#111111; margin:0 0 12px 0;">${heading}</h2>
        <p style="font-size:14px; color:#444444; margin:0 0 18px 0;">Use the 6-digit code below to continue:</p>
        <div style="font-family:monospace; font-size:28px; letter-spacing:6px; font-weight:700; color:#438D93; background:#EAF4F4; border:1px solid #BFE0E3; border-radius:10px; padding:14px; text-align:center;">
          ${otp}
        </div>
        <p style="font-size:12px; color:#666666; margin:18px 0 0 0;">
          This code expires in <strong>${expiryMinutes} minutes</strong>. Never share this code with anyone.
        </p>
      </div>
    </div>
  `;

  // 1. Prefer HTTPS Email APIs (never blocked by Render free tier)
  if (cfg.brevoApiKey) {
    return sendViaBrevo({
      apiKey: cfg.brevoApiKey,
      from: cfg.from,
      to,
      subject,
      textBody,
      htmlBody,
    });
  }

  if (cfg.resendApiKey) {
    return sendViaResend({
      apiKey: cfg.resendApiKey,
      from: cfg.from,
      to,
      subject,
      textBody,
      htmlBody,
    });
  }

  // 2. Fallback to SMTP (works locally; Render free tier blocks ports 587/465)
  const mailer = getTransporter(cfg);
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

    console.warn(`[EMAIL] No email provider configured in production. Unable to email ${to}.`);
    return {
      delivered: false,
      mode: "EMAIL_NOT_CONFIGURED",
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
    const hint =
      err.code === "ETIMEDOUT" || err.code === "ECONNECTION"
        ? " Outbound SMTP is likely blocked by your host (Render free tier). Add BREVO_API_KEY or RESEND_API_KEY in Render Environment Variables to send over HTTPS."
        : " Check SMTP settings or network connectivity.";
    const mailError = new Error(
      `Failed to send OTP email (${err.code || "SMTP_ERROR"}).${hint}`
    );
    mailError.statusCode = 502;
    throw mailError;
  }

  return {
    delivered: true,
    mode: "SMTP",
  };
};
