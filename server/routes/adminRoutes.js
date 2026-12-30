import express from "express";
import rateLimit from "express-rate-limit";
import {
  adminLogin,
  adminLogout,
  archiveAdminProperty,
  deleteAdminDocument,
  downloadAdminDocument,
  downloadAdminReport,
  exportAdminBackup,
  getAdminActivityLogs,
  getAdminAnalyses,
  getAdminAnalysisById,
  getAdminBackups,
  getAdminDashboardCharts,
  getAdminDashboardStats,
  getAdminDocumentById,
  getAdminDocuments,
  getAdminFindingById,
  getAdminFindings,
  getAdminProperties,
  getAdminPropertyById,
  getAdminRecentActivity,
  getAdminReports,
  getAdminSettings,
  getAdminSystemHealth,
  getAdminUserById,
  getAdminUsers,
  regenerateAdminReport,
  restoreAdminBackup,
  retryAdminAnalysis,
  retryAdminDocument,
  reviewAdminFinding,
  updateAdminSettings,
  updateAdminUserRole,
  updateAdminUserStatus,
} from "../controllers/adminController.js";
import { getAdminPayments } from "../controllers/paymentController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import {
  loginValidator,
  reviewFindingValidator,
  updateAdminSettingsValidator,
  updateUserRoleValidator,
  updateUserStatusValidator,
  validateObjectIdParam,
} from "../utils/validators.js";

const router = express.Router();

const adminAuthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.AUTH_RATE_LIMIT_MAX) || 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many admin login attempts. Please try again later.",
    errors: [],
  },
});

// Public admin login (still enforces ADMIN/SUPER_ADMIN role inside controller)
router.post("/auth/login", adminAuthLimiter, loginValidator, validate, adminLogin);

// All routes below require authenticated ADMIN or SUPER_ADMIN
const adminGuard = [protect, authorize("ADMIN", "SUPER_ADMIN")];

router.post("/auth/logout", ...adminGuard, adminLogout);

// Dashboard
router.get("/dashboard/stats", ...adminGuard, getAdminDashboardStats);
router.get("/dashboard/charts", ...adminGuard, getAdminDashboardCharts);
router.get("/dashboard/recent-activity", ...adminGuard, getAdminRecentActivity);

// Users
router.get("/users", ...adminGuard, getAdminUsers);
router.get(
  "/users/:id",
  ...adminGuard,
  validateObjectIdParam("id"),
  validate,
  getAdminUserById
);
router.patch(
  "/users/:id/status",
  ...adminGuard,
  validateObjectIdParam("id"),
  updateUserStatusValidator,
  validate,
  updateAdminUserStatus
);
router.patch(
  "/users/:id/role",
  ...adminGuard,
  validateObjectIdParam("id"),
  updateUserRoleValidator,
  validate,
  updateAdminUserRole
);

// Properties
router.get("/properties", ...adminGuard, getAdminProperties);
router.get(
  "/properties/:id",
  ...adminGuard,
  validateObjectIdParam("id"),
  validate,
  getAdminPropertyById
);
router.patch(
  "/properties/:id/archive",
  ...adminGuard,
  validateObjectIdParam("id"),
  validate,
  archiveAdminProperty
);

// Documents
router.get("/documents", ...adminGuard, getAdminDocuments);
router.get(
  "/documents/:id",
  ...adminGuard,
  validateObjectIdParam("id"),
  validate,
  getAdminDocumentById
);
router.get(
  "/documents/:id/download",
  ...adminGuard,
  validateObjectIdParam("id"),
  validate,
  downloadAdminDocument
);
router.post(
  "/documents/:id/retry",
  ...adminGuard,
  validateObjectIdParam("id"),
  validate,
  retryAdminDocument
);
router.delete(
  "/documents/:id",
  ...adminGuard,
  validateObjectIdParam("id"),
  validate,
  deleteAdminDocument
);

// Analyses
router.get("/analyses", ...adminGuard, getAdminAnalyses);
router.get(
  "/analyses/:id",
  ...adminGuard,
  validateObjectIdParam("id"),
  validate,
  getAdminAnalysisById
);
router.post(
  "/analyses/:id/retry",
  ...adminGuard,
  validateObjectIdParam("id"),
  validate,
  retryAdminAnalysis
);

// Findings
router.get("/findings", ...adminGuard, getAdminFindings);
router.get(
  "/findings/:id",
  ...adminGuard,
  validateObjectIdParam("id"),
  validate,
  getAdminFindingById
);
router.patch(
  "/findings/:id/status",
  ...adminGuard,
  validateObjectIdParam("id"),
  reviewFindingValidator,
  validate,
  reviewAdminFinding
);

// Reports
router.get("/reports", ...adminGuard, getAdminReports);
router.post(
  "/reports/:id/regenerate",
  ...adminGuard,
  validateObjectIdParam("id"),
  validate,
  regenerateAdminReport
);
router.get(
  "/reports/:id/download",
  ...adminGuard,
  validateObjectIdParam("id"),
  validate,
  downloadAdminReport
);

// System, Activity Logs, Settings
router.get("/system/health", ...adminGuard, getAdminSystemHealth);
router.get("/backups", ...adminGuard, getAdminBackups);
router.post("/backups/export", ...adminGuard, exportAdminBackup);
router.post("/backups/restore", ...adminGuard, restoreAdminBackup);
router.get("/payments", ...adminGuard, getAdminPayments);
router.get("/activity-logs", ...adminGuard, getAdminActivityLogs);
router.get("/settings", ...adminGuard, getAdminSettings);
router.put(
  "/settings",
  ...adminGuard,
  updateAdminSettingsValidator,
  validate,
  updateAdminSettings
);

export default router;
