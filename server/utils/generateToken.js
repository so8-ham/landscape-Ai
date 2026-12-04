import jwt from "jsonwebtoken";

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET || process.env.JWT_API_KEY;
  if (!secret) {
    throw new Error("JWT secret is not configured (JWT_SECRET / JWT_API_KEY)");
  }
  return secret;
};

/**
 * Generate a signed JWT for an authenticated user.
 */
export const generateToken = (userId, role = "USER") => {
  return jwt.sign({ id: userId, role }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

/**
 * Verify and decode a JWT token.
 */
export const verifyToken = (token) => {
  return jwt.verify(token, getJwtSecret());
};
