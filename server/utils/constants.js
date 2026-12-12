export const ACCOUNT_TYPES = ["INDIVIDUAL", "BUSINESS"];

export const USER_ROLES = ["USER", "ADMIN", "SUPER_ADMIN"];

export const ADMIN_ROLES = ["ADMIN", "SUPER_ADMIN"];

export const ADMIN_ACTION_TYPES = [
  "USER_REGISTER",
  "USER_LOGIN",
  "ADMIN_LOGIN",
  "ADMIN_LOGOUT",
  "USER_STATUS_CHANGED",
  "USER_ROLE_CHANGED",
  "PROPERTY_ARCHIVED",
  "DOCUMENT_ACCESSED",
  "DOCUMENT_RETRY",
  "DOCUMENT_DELETED",
  "ANALYSIS_RETRY",
  "FINDING_REVIEWED",
  "REPORT_REGENERATED",
  "SETTINGS_UPDATED",
];

export const ADMIN_TARGET_TYPES = [
  "USER",
  "PROPERTY",
  "DOCUMENT",
  "ANALYSIS",
  "FINDING",
  "REPORT",
  "SETTING",
  "SYSTEM",
];

export const PROPERTY_TYPES = [
  "Residential",
  "Commercial",
  "Agricultural",
  "Industrial",
  "Other",
];

export const OWNERSHIP_TYPES = [
  "Freehold",
  "Leasehold",
  "Joint",
  "Government",
  "Other",
];

export const AREA_UNITS = [
  "Square Feet",
  "Square Metres",
  "Acres",
  "Hectares",
  "Bigha",
  "Cents",
  "Guntha",
];

export const PROPERTY_STATUSES = ["DRAFT", "PROCESSING", "ANALYZED", "ARCHIVED"];

export const DOCUMENT_TYPES = [
  "SALE_DEED",
  "TITLE_DEED",
  "ENCUMBRANCE_CERTIFICATE",
  "LAND_RECORD",
  "MUTATION_CERTIFICATE",
  "PROPERTY_TAX_RECEIPT",
  "KHATA_CERTIFICATE",
  "KHASRA_RECORD",
  "KHATIAN_RECORD",
  "SURVEY_DOCUMENT",
  "POWER_OF_ATTORNEY",
  "OTHER",
];

export const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
];

export const STORAGE_PROVIDERS = ["Cloudinary"];

export const PROCESSING_STATUSES = [
  "UPLOADED",
  "PROCESSING",
  "COMPLETED",
  "FAILED",
];

export const JOB_STATUSES = ["PENDING", "PROCESSING", "COMPLETED", "FAILED"];

export const RISK_LEVELS = ["LOW", "MODERATE", "HIGH", "CRITICAL"];

export const FINDING_TYPES = [
  "OWNER_MISMATCH",
  "SURVEY_NUMBER_MISMATCH",
  "AREA_MISMATCH",
  "REGISTRATION_DETAILS_MISMATCH",
  "MISSING_DOCUMENT",
  "MISSING_INFORMATION",
  "DOCUMENT_DATE_INCONSISTENCY",
  "LOW_EXTRACTION_CONFIDENCE",
  "POSSIBLE_ENCUMBRANCE_INDICATOR",
  "MANUAL_REVIEW_REQUIRED",
];

export const FINDING_CATEGORIES = [
  "Ownership",
  "Area",
  "Identity",
  "Document",
  "Registration",
  "Encumbrance",
  "Legal",
  "Other",
];

export const FINDING_SEVERITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

export const FINDING_STATUSES = [
  "OPEN",
  "UNDER_REVIEW",
  "RESOLVED",
  "DISMISSED",
];

export const PROTOTYPE_SEVERITY_WEIGHTS = {
  LOW: 5,
  MEDIUM: 10,
  HIGH: 20,
  CRITICAL: 30,
};

export const RISK_SCORE_THRESHOLDS = [
  { max: 20, level: "LOW" },
  { max: 40, level: "MODERATE" },
  { max: 70, level: "HIGH" },
  { max: 100, level: "CRITICAL" },
];
