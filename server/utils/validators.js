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
