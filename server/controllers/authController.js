import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import { generateToken } from "../utils/generateToken.js";
import { sendError, sendSuccess } from "../utils/apiResponse.js";
import { logAdminAction } from "../utils/adminLogger.js";
import { USER_ROLES } from "../utils/constants.js";

/**
 * @desc    Register a new user (Individual or Business)
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, accountType, businessName, role } = req.body;

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return sendError(res, 409, "An account with this email already exists", [
      { field: "email", message: "Email is already registered" },
    ]);
  }

  const resolvedAccountType = accountType || "INDIVIDUAL";

  if (resolvedAccountType === "BUSINESS" && !businessName) {
    return sendError(
      res,
      400,
      "Business name is required for BUSINESS accounts",
      [{ field: "businessName", message: "businessName is required" }]
    );
  }

  // Individual accounts are Main Admin (ADMIN); Business accounts choose USER, ADMIN, or SUPER_ADMIN
  const resolvedRole =
    resolvedAccountType === "INDIVIDUAL"
      ? "ADMIN"
      : USER_ROLES.includes(role)
      ? role
      : "USER";

  const user = await User.create({
    name,
    email,
    password,
    phone: phone || null,
    accountType: resolvedAccountType,
    businessName: resolvedAccountType === "BUSINESS" ? businessName : businessName || null,
    role: resolvedRole,
  });

  const token = generateToken(user._id, user.role);

  await logAdminAction({
    adminId: user._id,
    actionType: "USER_REGISTER",
    targetType: "USER",
    targetId: user._id,
    outcome: "SUCCESS",
    reason: `New ${user.accountType} user registered`,
    metadata: { email: user.email, accountType: user.accountType },
    req,
  });

  return sendSuccess(res, 201, "User registered successfully", {
    user: user.toSafeObject(),
    token,
  });
});

/**
 * @desc    Authenticate user and return JWT
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+password"
  );

  if (!user) {
    return sendError(res, 401, "Invalid email or password");
  }

  if (!user.isActive) {
    return sendError(
      res,
      403,
      "Your account has been deactivated. Please contact support."
    );
  }

  const isPasswordValid = await user.matchPassword(password);
  if (!isPasswordValid) {
    return sendError(res, 401, "Invalid email or password");
  }

  // Ensure existing INDIVIDUAL accounts have Main Admin (ADMIN) role
  if (user.accountType === "INDIVIDUAL" && user.role === "USER") {
    user.role = "ADMIN";
    await user.save();
  }

  const token = generateToken(user._id, user.role);

  await logAdminAction({
    adminId: user._id,
    actionType: "USER_LOGIN",
    targetType: "USER",
    targetId: user._id,
    outcome: "SUCCESS",
    reason: "User signed in",
    metadata: { email: user.email, role: user.role },
    req,
  });

  return sendSuccess(res, 200, "Login successful", {
    user: user.toSafeObject(),
    token,
  });
});

/**
 * @desc    Get current logged-in user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, 200, "Current user retrieved successfully", {
    user: req.user.toSafeObject(),
  });
});

/**
 * @desc    Update current user's profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, accountType, businessName } = req.body;

  const user = await User.findById(req.user._id);
  if (!user) {
    return sendError(res, 404, "User not found");
  }

  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone || null;
  if (accountType !== undefined) user.accountType = accountType;
  if (businessName !== undefined) user.businessName = businessName || null;

  if (user.accountType === "BUSINESS" && !user.businessName) {
    return sendError(
      res,
      400,
      "Business name is required for BUSINESS accounts",
      [{ field: "businessName", message: "businessName is required" }]
    );
  }

  await user.save();

  return sendSuccess(res, 200, "Profile updated successfully", {
    user: user.toSafeObject(),
  });
});

/**
 * @desc    Change logged-in user's password
 * @route   PUT /api/auth/change-password
 * @access  Private
 */
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (currentPassword === newPassword) {
    return sendError(
      res,
      400,
      "New password must be different from your current password"
    );
  }

  const user = await User.findById(req.user._id).select("+password");
  if (!user) {
    return sendError(res, 404, "User not found");
  }

  const isMatch = await user.matchPassword(currentPassword);
  if (!isMatch) {
    return sendError(res, 401, "Current password is incorrect");
  }

  user.password = newPassword;
  await user.save();

  const token = generateToken(user._id, user.role);

  return sendSuccess(res, 200, "Password changed successfully", {
    token,
  });
});

/**
 * @desc    Stateless logout endpoint (client discards JWT)
 * @route   POST /api/auth/logout
 * @access  Private
 */
export const logout = asyncHandler(async (req, res) => {
  return sendSuccess(
    res,
    200,
    "Logged out successfully. Please remove the authentication token from client storage.",
    {}
  );
});
