import Razorpay from "razorpay";

let instance = null;
let lastKeyPair = "";

export const getRazorpayConfig = () => {
  const keyId = (process.env.RAZORPAY_KEY_ID || "").trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
  const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || "").trim();

  return {
    configured: Boolean(keyId && keySecret),
    keyId,
    keySecret,
    webhookSecret,
  };
};

export const getRazorpayClient = () => {
  const { configured, keyId, keySecret } = getRazorpayConfig();
  if (!configured) {
    const err = new Error(
      "Razorpay is not configured. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env."
    );
    err.statusCode = 503;
    throw err;
  }

  const pair = `${keyId}:${keySecret}`;
  if (!instance || lastKeyPair !== pair) {
    instance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
    lastKeyPair = pair;
  }

  return instance;
};
