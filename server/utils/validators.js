import { body, param, query } from "express-validator";
import {
  ACCOUNT_TYPES,
  AREA_UNITS,
  DOCUMENT_TYPES,
  FINDING_SEVERITIES,
  FINDING_STATUSES,
  OWNERSHIP_TYPES,
  PROPERTY_STATUSES,
  PROPERTY_TYPES,
  USER_ROLES,
} from "./constants.js";

export const validateObjectIdParam = (paramName = "id") => [
  param(paramName).isMongoId().withMessage(`Invalid ${paramName} format`),
];

export const registerValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be between 2 and 100 characters"),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6, max: 128 })
    .withMessage("Password must be between 6 and 128 characters"),
  body("phone")
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .matches(/^[+]?[\d\s-]{10,15}$/)
    .withMessage("Please enter a valid phone number"),
  body("accountType")
    .optional()
    .isIn(ACCOUNT_TYPES)
    .withMessage(`accountType must be one of: ${ACCOUNT_TYPES.join(", ")}`),
  body("businessName")
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ max: 150 })
    .withMessage("Business name cannot exceed 150 characters"),
  body("role")
    .optional()
    .isIn(USER_ROLES)
    .withMessage(`role must be one of: ${USER_ROLES.join(", ")}`),
];

export const loginValidator = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];

export const updateProfileValidator = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be between 2 and 100 characters"),
  body("phone")
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .matches(/^[+]?[\d\s-]{10,15}$/)
    .withMessage("Please enter a valid phone number"),
  body("accountType")
    .optional()
    .isIn(ACCOUNT_TYPES)
    .withMessage(`accountType must be one of: ${ACCOUNT_TYPES.join(", ")}`),
  body("businessName")
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ max: 150 })
    .withMessage("Business name cannot exceed 150 characters"),
  body("role")
    .optional()
    .isIn(USER_ROLES)
    .withMessage(`role must be one of: ${USER_ROLES.join(", ")}`),
];

export const changePasswordValidator = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required"),
  body("newPassword")
    .notEmpty()
    .withMessage("New password is required")
    .isLength({ min: 6, max: 128 })
    .withMessage("New password must be between 6 and 128 characters"),
];

export const createPropertyValidator = [
  body("propertyName")
    .trim()
    .notEmpty()
    .withMessage("Property name is required")
    .isLength({ max: 150 })
    .withMessage("Property name cannot exceed 150 characters"),
  body("propertyType")
    .notEmpty()
    .withMessage("Property type is required")
    .isIn(PROPERTY_TYPES)
    .withMessage(`propertyType must be one of: ${PROPERTY_TYPES.join(", ")}`),
  body("ownershipType")
    .optional({ nullable: true, checkFalsy: true })
    .isIn(OWNERSHIP_TYPES)
    .withMessage(`ownershipType must be one of: ${OWNERSHIP_TYPES.join(", ")}`),
  body("state").trim().notEmpty().withMessage("State is required"),
  body("district").trim().notEmpty().withMessage("District is required"),
  body("city").optional({ nullable: true }).trim(),
  body("locality").optional({ nullable: true }).trim(),
  body("fullAddress").trim().notEmpty().withMessage("Full address is required"),
  body("pincode")
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .matches(/^\d{6}$/)
    .withMessage("Pincode must be a 6-digit number"),
  body("area")
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage("Area must be a positive number"),
  body("areaUnit")
    .optional({ nullable: true, checkFalsy: true })
    .isIn(AREA_UNITS)
    .withMessage(`areaUnit must be one of: ${AREA_UNITS.join(", ")}`),
  body("status")
    .optional()
    .isIn(PROPERTY_STATUSES)
    .withMessage(`status must be one of: ${PROPERTY_STATUSES.join(", ")}`),
];

export const updatePropertyValidator = [
  body("propertyName")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Property name cannot be empty")
    .isLength({ max: 150 })
    .withMessage("Property name cannot exceed 150 characters"),
  body("propertyType")
    .optional()
    .isIn(PROPERTY_TYPES)
    .withMessage(`propertyType must be one of: ${PROPERTY_TYPES.join(", ")}`),
  body("ownershipType")
    .optional({ nullable: true, checkFalsy: true })
    .isIn(OWNERSHIP_TYPES)
    .withMessage(`ownershipType must be one of: ${OWNERSHIP_TYPES.join(", ")}`),
  body("pincode")
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .matches(/^\d{6}$/)
    .withMessage("Pincode must be a 6-digit number"),
  body("area")
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage("Area must be a positive number"),
  body("areaUnit")
    .optional({ nullable: true, checkFalsy: true })
    .isIn(AREA_UNITS)
    .withMessage(`areaUnit must be one of: ${AREA_UNITS.join(", ")}`),
  body("status")
    .optional()
    .isIn(PROPERTY_STATUSES)
    .withMessage(`status must be one of: ${PROPERTY_STATUSES.join(", ")}`),
];

export const updateDocumentTypeValidator = [
  body("documentType")
    .notEmpty()
    .withMessage("documentType is required")
    .isIn(DOCUMENT_TYPES)
    .withMessage(`documentType must be one of: ${DOCUMENT_TYPES.join(", ")}`),
];

export const analyzePropertyValidator = [
  body("documentIds")
    .optional()
    .isArray({ min: 1 })
    .withMessage("documentIds must be a non-empty array of document IDs"),
  body("documentIds.*")
    .optional()
    .isMongoId()
    .withMessage("Each documentId must be a valid MongoDB ObjectId"),
];

export const findingsQueryValidator = [
  query("severity")
    .optional()
    .isIn(FINDING_SEVERITIES)
    .withMessage(`severity must be one of: ${FINDING_SEVERITIES.join(", ")}`),
  query("status")
    .optional()
    .isIn(FINDING_STATUSES)
    .withMessage(`status must be one of: ${FINDING_STATUSES.join(", ")}`),
];

export const updateUserStatusValidator = [
  body("isActive")
    .isBoolean()
    .withMessage("isActive must be a boolean (true or false)"),
  body("reason")
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 500 })
    .withMessage("Reason cannot exceed 500 characters"),
];

export const updateUserRoleValidator = [
  body("role")
    .notEmpty()
    .withMessage("role is required")
    .isIn(USER_ROLES)
    .withMessage(`role must be one of: ${USER_ROLES.join(", ")}`),
  body("reason")
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 500 })
    .withMessage("Reason cannot exceed 500 characters"),
];

export const reviewFindingValidator = [
  body("status")
    .notEmpty()
    .withMessage("status is required")
    .isIn(FINDING_STATUSES)
    .withMessage(`status must be one of: ${FINDING_STATUSES.join(", ")}`),
  body("reviewNote")
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 500 })
    .withMessage("reviewNote cannot exceed 500 characters"),
];

export const updateAdminSettingsValidator = [
  body("maxFileSizeMb")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("maxFileSizeMb must be an integer between 1 and 50"),
  body("allowRegistrations")
    .optional()
    .isBoolean()
    .withMessage("allowRegistrations must be a boolean"),
  body("maintenanceNotice")
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 300 })
    .withMessage("maintenanceNotice cannot exceed 300 characters"),
];

export const emailOnlyValidator = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),
];

export const verifyEmailOtpValidator = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),
  body("otp")
    .trim()
    .notEmpty()
    .withMessage("OTP is required")
    .matches(/^\d{6}$/)
    .withMessage("OTP must be a 6-digit number"),
];

export const resetPasswordValidator = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),
  body("otp")
    .trim()
    .notEmpty()
    .withMessage("OTP is required")
    .matches(/^\d{6}$/)
    .withMessage("OTP must be a 6-digit number"),
  body("newPassword")
    .notEmpty()
    .withMessage("New password is required")
    .isLength({ min: 6, max: 128 })
    .withMessage("New password must be between 6 and 128 characters"),
];

export const createPaymentOrderValidator = [
  body("planId")
    .trim()
    .notEmpty()
    .withMessage("planId is required")
    .isIn(["BASIC_PACK", "PRO_PACK", "ENTERPRISE_PACK"])
    .withMessage("Invalid planId selected"),
];

export const verifyPaymentValidator = [
  body("razorpay_order_id")
    .trim()
    .notEmpty()
    .withMessage("razorpay_order_id is required"),
  body("razorpay_payment_id")
    .trim()
    .notEmpty()
    .withMessage("razorpay_payment_id is required"),
  body("razorpay_signature")
    .trim()
    .notEmpty()
    .withMessage("razorpay_signature is required"),
];
