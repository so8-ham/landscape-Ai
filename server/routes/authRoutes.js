import express from "express";
import rateLimit from "express-rate-limit";
import {
  changePassword,
  forgotPassword,
  getMe,
  login,
  logout,
  register,
  resetPassword,
  sendVerificationOtp,
  updateProfile,
  verifyEmail,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import {
  changePasswordValidator,
  emailOnlyValidator,
  loginValidator,
  registerValidator,
  resetPasswordValidator,
  updateProfileValidator,
  verifyEmailOtpValidator,
} from "../utils/validators.js";

const router = express.Router();

// Dedicated rate limiter for authentication attempts
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: Number(process.env.AUTH_RATE_LIMIT_MAX) || 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again after 15 minutes.",
    errors: [],
  },
});

router.post("/register", authLimiter, registerValidator, validate, register);
router.post("/login", authLimiter, loginValidator, validate, login);
router.post(
  "/send-verification-otp",
  authLimiter,
  emailOnlyValidator,
  validate,
  sendVerificationOtp
);
router.post(
  "/verify-email",
  authLimiter,
  verifyEmailOtpValidator,
  validate,
  verifyEmail
);
router.post(
  "/forgot-password",
  authLimiter,
  emailOnlyValidator,
  validate,
  forgotPassword
);
router.post(
  "/reset-password",
  authLimiter,
  resetPasswordValidator,
  validate,
  resetPassword
);
router.get("/me", protect, getMe);
router.put("/profile", protect, updateProfileValidator, validate, updateProfile);
router.put(
  "/change-password",
  protect,
  changePasswordValidator,
  validate,
  changePassword
);
router.post("/logout", protect, logout);

export default router;
