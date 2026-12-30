import api from "./api.js";

export const registerUser = async (payload) => {
  const { data } = await api.post("/auth/register", payload);
  return data.data;
};

export const loginUser = async (payload) => {
  const { data } = await api.post("/auth/login", payload);
  return data.data;
};

export const getCurrentUser = async () => {
  const { data } = await api.get("/auth/me");
  return data.data.user;
};

export const updateUserProfile = async (payload) => {
  const { data } = await api.put("/auth/profile", payload);
  return data.data.user;
};

export const changeUserPassword = async (payload) => {
  const { data } = await api.put("/auth/change-password", payload);
  return data.data;
};

export const logoutUser = async () => {
  const { data } = await api.post("/auth/logout");
  return data;
};

export const sendVerificationOtp = async (payload) => {
  const { data } = await api.post("/auth/send-verification-otp", payload);
  return data.data;
};

export const verifyEmailWithOtp = async (payload) => {
  const { data } = await api.post("/auth/verify-email", payload);
  return data.data;
};

export const forgotPasswordRequest = async (payload) => {
  const { data } = await api.post("/auth/forgot-password", payload);
  return data.data;
};

export const resetPasswordWithOtp = async (payload) => {
  const { data } = await api.post("/auth/reset-password", payload);
  return data.data;
};
