import api from "./api.js";

export const getPaymentPlans = async () => {
  const { data } = await api.get("/payments/plans");
  return data.data;
};

export const createPaymentOrder = async (planId) => {
  const { data } = await api.post("/payments/create-order", { planId });
  return data.data;
};

export const verifyPaymentOrder = async (payload) => {
  const { data } = await api.post("/payments/verify", payload);
  return data.data;
};

export const getPaymentHistory = async () => {
  const { data } = await api.get("/payments/history");
  return data.data;
};

/**
 * Dynamically loads the official Razorpay Checkout script once.
 */
export const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};
