import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import { verifyToken } from "../utils/generateToken.js";
import { sendError } from "../utils/apiResponse.js";

/**
 * Protect private routes by validating Bearer JWT token.
 */
export const protect = asyncHandler(async (req, res, next) => {
  let token = null;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return sendError(res, 401, "Not authorized. Authentication token missing.");
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    const message =
      err.name === "TokenExpiredError"
        ? "Authentication token has expired. Please log in again."
        : "Not authorized. Invalid authentication token.";
    return sendError(res, 401, message);
  }

  const user = await User.findById(decoded.id).select("-password");

  if (!user) {
    return sendError(res, 401, "Not authorized. User no longer exists.");
  }

  if (!user.isActive) {
    return sendError(
      res,
      403,
      "Account is deactivated. Please contact support."
    );
  }

  // Ensure existing INDIVIDUAL accounts automatically have Main Admin (ADMIN) role even on page refresh
  if (user.accountType === "INDIVIDUAL" && user.role === "USER") {
    user.role = "ADMIN";
    await user.save();
  }

  req.user = user;
  return next();
});

/**
 * Restrict route access to specific user roles (e.g., "ADMIN", "USER").
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, "Not authorized.");
    }

    if (!roles.includes(req.user.role)) {
      return sendError(
        res,
        403,
        `Access denied. Role '${req.user.role}' is not permitted to perform this action.`
      );
    }

    return next();
  };
};
