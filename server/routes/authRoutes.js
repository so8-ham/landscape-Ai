import express from "express";
import rateLimit from "express-rate-limit";
import {
  changePassword,
  getMe,
  login,
  logout,
  register,
  updateProfile,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import {
  changePasswordValidator,
  loginValidator,
  registerValidator,
  updateProfileValidator,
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
