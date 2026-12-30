import { v2 as cloudinary } from "cloudinary";
import User from "../models/User.js";
import Property from "../models/Property.js";
import Document from "../models/Document.js";
import Extraction from "../models/Extraction.js";
import Analysis from "../models/Analysis.js";
import Finding from "../models/Finding.js";
import AdminActivityLog from "../models/AdminActivityLog.js";
import AdminSetting from "../models/AdminSetting.js";
import DatabaseBackup from "../models/DatabaseBackup.js";
import {
  createDatabaseBackup,
  restoreDatabaseBackup,
} from "../services/backupService.js";

import asyncHandler from "../utils/asyncHandler.js";
import { generateToken } from "../utils/generateToken.js";
import { sendError, sendSuccess } from "../utils/apiResponse.js";
import {
  ADMIN_ROLES,
  ALLOWED_MIME_TYPES,
  FINDING_SEVERITIES,
} from "../utils/constants.js";
import { logAdminAction } from "../utils/adminLogger.js";
import { getDbStatus } from "../config/db.js";
import {
  deleteFromCloudinary,
  ensureCloudinaryConfigured,
  generateSignedDownloadUrl,
  isCloudinaryConfigured,
} from "../config/cloudinary.js";
import { getGroqModel } from "../config/ai.js";
import { getSystemErrorMetrics } from "../middleware/errorMiddleware.js";
import { runExtractionPipeline } from "./extractionController.js";
import {
  comparePropertyExtractions,
  generateAnalysisAiSummary,
} from "../services/comparisonService.js";
import { calculatePrototypeRiskScore } from "../services/riskScoringService.js";
import {
  generateDueDiligencePdfBuffer,
  REPORT_LEGAL_DISCLAIMER,
} from "../services/pdfReportService.js";

const parsePagination = (query) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
  return { page, limit, skip: (page - 1) * limit };
};

const formatSafeAdminDoc = (doc) => ({
  _id: doc._id,
  documentName: doc.documentName,
  documentType: doc.documentType,
  storageProvider: doc.storageProvider,
  mimeType: doc.mimeType,
  fileSize: doc.fileSize,
  pageCount: doc.pageCount,
  processingStatus: doc.processingStatus,
  ocrStatus: doc.ocrStatus,
  uploadedAt: doc.uploadedAt,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
  propertyId: doc.propertyId,
  userId: doc.userId,
});

// ─── 1. Admin Authentication ──────────────────────────────────────────────────

export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+password"
  );

  if (!user) {
    return sendError(res, 401, "Invalid email or password");
  }

  if (!user.isActive) {
    return sendError(res, 403, "Administrator account is deactivated.");
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    return sendError(res, 401, "Invalid email or password");
  }

  if (user.accountType === "INDIVIDUAL" && user.role === "USER") {
    user.role = "ADMIN";
    await user.save();
  }

  if (!ADMIN_ROLES.includes(user.role)) {
    return sendError(
      res,
      403,
      "Access denied. Administrator privileges are required."
    );
  }

  const token = generateToken(user._id, user.role);

  await logAdminAction({
    adminId: user._id,
    actionType: "ADMIN_LOGIN",
    targetType: "SYSTEM",
    outcome: "SUCCESS",
    reason: "Admin panel sign-in",
    req,
  });

  return sendSuccess(res, 200, "Admin login successful", {
    user: user.toSafeObject(),
    token,
  });
});

export const adminLogout = asyncHandler(async (req, res) => {
  await logAdminAction({
    adminId: req.user._id,
    actionType: "ADMIN_LOGOUT",
    targetType: "SYSTEM",
    outcome: "SUCCESS",
    reason: "Admin panel sign-out",
    req,
  });

  return sendSuccess(res, 200, "Admin logged out successfully", {});
});

// ─── 2. Admin Dashboard ───────────────────────────────────────────────────────

export const getAdminDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    individualUsers,
    businessUsers,
    totalProperties,
    totalDocuments,
    totalAnalyses,
    completedAnalyses,
    processingAnalyses,
    failedAnalyses,
    totalFindings,
  ] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ accountType: "INDIVIDUAL" }),
    User.countDocuments({ accountType: "BUSINESS" }),
    Property.countDocuments({}),
    Document.countDocuments({}),
    Analysis.countDocuments({}),
    Analysis.countDocuments({ analysisStatus: "COMPLETED" }),
    Analysis.countDocuments({
      analysisStatus: { $in: ["PENDING", "PROCESSING"] },
    }),
    Analysis.countDocuments({ analysisStatus: "FAILED" }),
    Finding.countDocuments({}),
  ]);

  return sendSuccess(res, 200, "Dashboard statistics retrieved", {
    stats: {
      totalUsers,
      individualUsers,
      businessUsers,
      totalProperties,
      totalDocuments,
      totalAnalyses,
      completedAnalyses,
      processingAnalyses,
      failedAnalyses,
      totalFindings,
    },
  });
});

export const getAdminDashboardCharts = asyncHandler(async (req, res) => {
  const since = new Date();
  since.setDate(since.getDate() - 30);

  const dailyPipeline = (dateField = "createdAt") => [
    { $match: { [dateField]: { $gte: since } } },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: `$${dateField}` },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, date: "$_id", count: 1 } },
  ];

  const [
    userTrends,
    propertyTrends,
    documentTrends,
    analysisStatusAgg,
    findingSeverityAgg,
  ] = await Promise.all([
    User.aggregate(dailyPipeline("createdAt")),
    Property.aggregate(dailyPipeline("createdAt")),
    Document.aggregate([
      { $match: { isDeleted: false, createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, date: "$_id", count: 1 } },
    ]),
    Analysis.aggregate([
      { $group: { _id: "$analysisStatus", count: { $sum: 1 } } },
      { $project: { _id: 0, status: "$_id", count: 1 } },
    ]),
    Finding.aggregate([
      { $group: { _id: "$severity", count: { $sum: 1 } } },
      { $project: { _id: 0, severity: "$_id", count: 1 } },
    ]),
  ]);

  const severityMap = Object.fromEntries(
    findingSeverityAgg.map((item) => [item.severity, item.count])
  );
  const findingSeverityDistribution = FINDING_SEVERITIES.map((sev) => ({
    severity: sev,
    count: severityMap[sev] || 0,
  }));

  return sendSuccess(res, 200, "Dashboard charts retrieved", {
    charts: {
      userTrends,
      propertyTrends,
      documentTrends,
      analysisOutcomeDistribution: analysisStatusAgg,
      findingSeverityDistribution,
    },
  });
});

export const getAdminRecentActivity = asyncHandler(async (req, res) => {
  const [recentUsers, recentProperties, recentDocuments, recentAnalyses, recentLogs] =
    await Promise.all([
      User.find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .select("name email accountType role isActive createdAt"),
      Property.find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("userId", "name email")
        .select("propertyName propertyType state district status createdAt userId"),
      Document.find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("propertyId", "propertyName")
        .populate("userId", "name email")
        .select(
          "documentName documentType processingStatus ocrStatus fileSize createdAt propertyId userId"
        ),
      Analysis.find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("propertyId", "propertyName")
        .populate("userId", "name email")
        .select(
          "analysisNumber analysisStatus riskScore riskLevel totalFindings createdAt propertyId userId"
        ),
      AdminActivityLog.find({})
        .sort({ createdAt: -1 })
        .limit(8)
        .populate("adminId", "name email role"),
    ]);

  return sendSuccess(res, 200, "Recent platform activity retrieved", {
    recentUsers,
    recentProperties,
    recentDocuments,
    recentAnalyses,
    recentAdminLogs: recentLogs,
  });
});

// ─── 3. User Management ───────────────────────────────────────────────────────

export const getAdminUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const { search, accountType, isActive, role } = req.query;

  const filter = {};
  if (accountType) filter.accountType = accountType;
  if (role) filter.role = role;
  if (isActive === "true") filter.isActive = true;
  if (isActive === "false") filter.isActive = false;

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [{ name: regex }, { email: regex }, { businessName: regex }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select("-password")
      .lean(),
    User.countDocuments(filter),
  ]);

  const userIds = users.map((u) => u._id);

  const [propCounts, docCounts, analysisCounts] = await Promise.all([
    Property.aggregate([
      { $match: { userId: { $in: userIds } } },
      { $group: { _id: "$userId", count: { $sum: 1 } } },
    ]),
    Document.aggregate([
      { $match: { userId: { $in: userIds }, isDeleted: false } },
      { $group: { _id: "$userId", count: { $sum: 1 } } },
    ]),
    Analysis.aggregate([
      { $match: { userId: { $in: userIds } } },
      { $group: { _id: "$userId", count: { $sum: 1 } } },
    ]),
  ]);

  const toMap = (arr) =>
    Object.fromEntries(arr.map((item) => [item._id.toString(), item.count]));
  const propMap = toMap(propCounts);
  const docMap = toMap(docCounts);
  const analysisMap = toMap(analysisCounts);

  const enrichedUsers = users.map((u) => ({
    ...u,
    propertyCount: propMap[u._id.toString()] || 0,
    documentCount: docMap[u._id.toString()] || 0,
    analysisCount: analysisMap[u._id.toString()] || 0,
  }));

  return sendSuccess(res, 200, "Users retrieved", {
    users: enrichedUsers,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

export const getAdminUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("-password").lean();
  if (!user) {
    return sendError(res, 404, "User not found");
  }

  const [propertyCount, documentCount, analysisCount, recentProperties] =
    await Promise.all([
      Property.countDocuments({ userId: user._id }),
      Document.countDocuments({ userId: user._id }),
      Analysis.countDocuments({ userId: user._id }),
      Property.find({ userId: user._id })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("propertyName propertyType state district status createdAt"),
    ]);

  return sendSuccess(res, 200, "User details retrieved", {
    user: {
      ...user,
      propertyCount,
      documentCount,
      analysisCount,
    },
    recentProperties,
  });
});

export const updateAdminUserStatus = asyncHandler(async (req, res) => {
  const targetUser = await User.findById(req.params.id);
  if (!targetUser) {
    return sendError(res, 404, "User not found");
  }

  if (targetUser._id.toString() === req.user._id.toString()) {
    return sendError(
      res,
      400,
      "Administrators cannot deactivate their own account."
    );
  }

  if (
    targetUser.role === "SUPER_ADMIN" &&
    req.user.role !== "SUPER_ADMIN"
  ) {
    return sendError(
      res,
      403,
      "Only SUPER_ADMIN can modify another SUPER_ADMIN account."
    );
  }

  const previousStatus = targetUser.isActive;
  targetUser.isActive = Boolean(req.body.isActive);
  await targetUser.save();

  await logAdminAction({
    adminId: req.user._id,
    actionType: "USER_STATUS_CHANGED",
    targetType: "USER",
    targetId: targetUser._id,
    outcome: "SUCCESS",
    reason:
      req.body.reason ||
      `Account ${targetUser.isActive ? "activated" : "deactivated"}`,
    metadata: {
      previousStatus,
      newStatus: targetUser.isActive,
      userEmail: targetUser.email,
    },
    req,
  });

  return sendSuccess(
    res,
    200,
    `User account ${targetUser.isActive ? "activated" : "deactivated"} successfully`,
    { user: targetUser.toSafeObject() }
  );
});

export const updateAdminUserRole = asyncHandler(async (req, res) => {
  const { role, reason } = req.body;
  const targetUser = await User.findById(req.params.id);
  if (!targetUser) {
    return sendError(res, 404, "User not found");
  }

  if (targetUser._id.toString() === req.user._id.toString()) {
    return sendError(
      res,
      400,
      "Administrators cannot modify their own role."
    );
  }

  // Only SUPER_ADMIN can grant or revoke ADMIN / SUPER_ADMIN roles
  const involvesAdminRole =
    ADMIN_ROLES.includes(role) || ADMIN_ROLES.includes(targetUser.role);
  if (involvesAdminRole && req.user.role !== "SUPER_ADMIN") {
    return sendError(
      res,
      403,
      "Only SUPER_ADMIN is authorized to assign or revoke administrative roles."
    );
  }

  const previousRole = targetUser.role;
  targetUser.role = role;
  await targetUser.save();

  await logAdminAction({
    adminId: req.user._id,
    actionType: "USER_ROLE_CHANGED",
    targetType: "USER",
    targetId: targetUser._id,
    outcome: "SUCCESS",
    reason: reason || `Role updated from ${previousRole} to ${role}`,
    metadata: {
      previousRole,
      newRole: role,
      userEmail: targetUser.email,
    },
    req,
  });

  return sendSuccess(res, 200, "User role updated successfully", {
    user: targetUser.toSafeObject(),
  });
});

// ─── 4. Property Management ───────────────────────────────────────────────────

export const getAdminProperties = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const { search, state, district, status, propertyType } = req.query;

  const filter = {};
  if (state) filter.state = new RegExp(`^${state.trim()}$`, "i");
  if (district) filter.district = new RegExp(`^${district.trim()}$`, "i");
  if (status) filter.status = status;
  if (propertyType) filter.propertyType = propertyType;

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [
      { propertyName: regex },
      { fullAddress: regex },
      { city: regex },
      { locality: regex },
      { state: regex },
      { district: regex },
    ];
  }

  const [properties, total] = await Promise.all([
    Property.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("userId", "name email accountType")
      .populate("latestAnalysisId", "analysisNumber analysisStatus riskScore riskLevel")
      .lean(),
    Property.countDocuments(filter),
  ]);

  const propIds = properties.map((p) => p._id);
  const docCounts = await Document.aggregate([
    { $match: { propertyId: { $in: propIds }, isDeleted: false } },
    { $group: { _id: "$propertyId", count: { $sum: 1 } } },
  ]);
  const docMap = Object.fromEntries(
    docCounts.map((d) => [d._id.toString(), d.count])
  );

  const enriched = properties.map((p) => ({
    ...p,
    documentCount: docMap[p._id.toString()] || 0,
  }));

  return sendSuccess(res, 200, "Properties retrieved", {
    properties: enriched,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

export const getAdminPropertyById = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id)
    .populate("userId", "name email accountType businessName")
    .populate("latestAnalysisId", "analysisNumber analysisStatus riskScore riskLevel completedAt");

  if (!property) {
    return sendError(res, 404, "Property not found");
  }

  const [documents, analyses] = await Promise.all([
    Document.find({ propertyId: property._id }).sort({ createdAt: -1 }),
    Analysis.find({ propertyId: property._id })
      .sort({ createdAt: -1 })
      .select("analysisNumber analysisStatus riskScore riskLevel totalFindings createdAt completedAt"),
  ]);

  return sendSuccess(res, 200, "Property details retrieved", {
    property,
    documents: documents.map(formatSafeAdminDoc),
    analyses,
  });
});

export const archiveAdminProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) {
    return sendError(res, 404, "Property not found");
  }

  const previousStatus = property.status;
  property.status = "ARCHIVED";
  await property.save();

  await logAdminAction({
    adminId: req.user._id,
    actionType: "PROPERTY_ARCHIVED",
    targetType: "PROPERTY",
    targetId: property._id,
    outcome: "SUCCESS",
    reason: req.body?.reason || "Archived by administrator",
    metadata: { previousStatus, propertyName: property.propertyName },
    req,
  });

  return sendSuccess(res, 200, "Property archived by administrator", {
    property,
  });
});

// ─── 5. Document Monitoring ───────────────────────────────────────────────────

export const getAdminDocuments = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const { search, documentType, processingStatus, ocrStatus } = req.query;

  const filter = {};
  if (documentType) filter.documentType = documentType;
  if (processingStatus) filter.processingStatus = processingStatus;
  if (ocrStatus) filter.ocrStatus = ocrStatus;
  if (search && search.trim()) {
    filter.documentName = new RegExp(search.trim(), "i");
  }

  const [docs, total] = await Promise.all([
    Document.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("propertyId", "propertyName state district")
      .populate("userId", "name email"),
    Document.countDocuments(filter),
  ]);

  return sendSuccess(res, 200, "Documents retrieved", {
    documents: docs.map(formatSafeAdminDoc),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

export const getAdminDocumentById = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id)
    .populate("propertyId", "propertyName state district")
    .populate("userId", "name email");

  if (!doc) {
    return sendError(res, 404, "Document not found");
  }

  const extractions = await Extraction.find({ documentId: doc._id })
    .sort({ extractionVersion: -1 })
    .select(
      "extractionVersion status documentCategory aiModel errorMessage createdAt updatedAt"
    );

  return sendSuccess(res, 200, "Document metadata retrieved", {
    document: formatSafeAdminDoc(doc),
    extractions,
  });
});

export const downloadAdminDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) {
    return sendError(res, 404, "Document not found");
  }

  if (doc.storageProvider !== "Cloudinary" || !doc.storageKey) {
    return sendError(res, 404, "Cloudinary storage reference unavailable");
  }

  const signedUrl = generateSignedDownloadUrl(doc.storageKey, {
    resourceType: doc.cloudinaryResourceType || "image",
    expiresInSeconds: 180,
    mimeType: doc.mimeType,
  });

  await logAdminAction({
    adminId: req.user._id,
    actionType: "DOCUMENT_ACCESSED",
    targetType: "DOCUMENT",
    targetId: doc._id,
    outcome: "SUCCESS",
    reason: req.query.reason || "Admin authorized document download",
    metadata: { documentName: doc.documentName },
    req,
  });

  return sendSuccess(res, 200, "Authorized download URL generated", {
    downloadUrl: signedUrl,
    expiresInSeconds: 180,
    documentName: doc.documentName,
    mimeType: doc.mimeType,
  });
});

export const retryAdminDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) {
    return sendError(res, 404, "Document not found");
  }

  if (doc.processingStatus === "PROCESSING" || doc.ocrStatus === "PROCESSING") {
    return sendError(
      res,
      409,
      "Document processing is already in progress. Duplicate retry blocked."
    );
  }

  try {
    const extraction = await runExtractionPipeline(doc, { forceOcr: true });

    await logAdminAction({
      adminId: req.user._id,
      actionType: "DOCUMENT_RETRY",
      targetType: "DOCUMENT",
      targetId: doc._id,
      outcome: "SUCCESS",
      reason: req.body?.reason || "Retried OCR & AI extraction",
      metadata: { extractionVersion: extraction.extractionVersion },
      req,
    });

    return sendSuccess(res, 200, "Document processing retried successfully", {
      extractionId: extraction._id,
      extractionVersion: extraction.extractionVersion,
      status: extraction.status,
    });
  } catch (err) {
    await logAdminAction({
      adminId: req.user._id,
      actionType: "DOCUMENT_RETRY",
      targetType: "DOCUMENT",
      targetId: doc._id,
      outcome: "FAILED",
      reason: err.message,
      req,
    });
    throw err;
  }
});

export const deleteAdminDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) {
    return sendError(res, 404, "Document not found");
  }

  if (doc.storageProvider === "Cloudinary" && doc.storageKey) {
    await deleteFromCloudinary(
      doc.storageKey,
      doc.cloudinaryResourceType || "image"
    ).catch((err) => {
      console.warn(`Cloudinary admin delete warning: ${err.message}`);
    });
  }

  doc.isDeleted = true;
  await doc.save();

  await logAdminAction({
    adminId: req.user._id,
    actionType: "DOCUMENT_DELETED",
    targetType: "DOCUMENT",
    targetId: doc._id,
    outcome: "SUCCESS",
    reason: req.body?.reason || "Removed invalid or abusive upload",
    metadata: { documentName: doc.documentName },
    req,
  });

  return sendSuccess(res, 200, "Document removed by administrator", {
    deletedId: doc._id,
  });
});

// ─── 6. AI Analysis & Processing Monitoring ───────────────────────────────────

export const getAdminAnalyses = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const { analysisStatus, propertyId, userId, failedOnly, startDate, endDate } =
    req.query;

  const filter = {};
  if (analysisStatus) filter.analysisStatus = analysisStatus;
  if (failedOnly === "true") filter.analysisStatus = "FAILED";
  if (propertyId) filter.propertyId = propertyId;
  if (userId) filter.userId = userId;

  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) filter.createdAt.$lte = new Date(endDate);
  }

  const [analyses, total] = await Promise.all([
    Analysis.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("propertyId", "propertyName state district")
      .populate("userId", "name email")
      .lean(),
    Analysis.countDocuments(filter),
  ]);

  const enriched = analyses.map((a) => ({
    ...a,
    durationMs:
      a.startedAt && a.completedAt
        ? Math.max(0, new Date(a.completedAt) - new Date(a.startedAt))
        : null,
  }));

  return sendSuccess(res, 200, "Analyses retrieved", {
    analyses: enriched,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

export const getAdminAnalysisById = asyncHandler(async (req, res) => {
  const analysis = await Analysis.findById(req.params.id)
    .populate("propertyId", "propertyName state district status")
    .populate("userId", "name email accountType")
    .populate(
      "documentIds",
      "documentName documentType processingStatus ocrStatus"
    )
    .populate(
      "extractionIds",
      "extractionVersion status aiModel errorMessage documentId"
    )
    .lean();

  if (!analysis) {
    return sendError(res, 404, "Analysis not found");
  }

  const findingsCount = await Finding.countDocuments({
    analysisId: analysis._id,
  });

  return sendSuccess(res, 200, "Analysis monitoring details retrieved", {
    analysis: {
      ...analysis,
      durationMs:
        analysis.startedAt && analysis.completedAt
          ? Math.max(
              0,
              new Date(analysis.completedAt) - new Date(analysis.startedAt)
            )
          : null,
      findingsCount,
    },
  });
});

export const retryAdminAnalysis = asyncHandler(async (req, res) => {
  const analysis = await Analysis.findById(req.params.id);
  if (!analysis) {
    return sendError(res, 404, "Analysis not found");
  }

  if (analysis.analysisStatus === "PROCESSING") {
    return sendError(
      res,
      409,
      "Analysis is already processing. Duplicate retry prevented."
    );
  }

  if (analysis.analysisStatus === "COMPLETED") {
    return sendError(
      res,
      400,
      "Only FAILED or PENDING analyses can be retried."
    );
  }

  const property = await Property.findById(analysis.propertyId);
  if (!property) {
    return sendError(res, 404, "Associated property not found");
  }

  const documents = await Document.find({
    _id: { $in: analysis.documentIds },
  });
  if (documents.length === 0) {
    return sendError(
      res,
      400,
      "No active documents remain for this analysis."
    );
  }

  analysis.analysisStatus = "PROCESSING";
  analysis.errorMessage = null;
  analysis.startedAt = new Date();
  analysis.completedAt = null;
  await analysis.save();

  try {
    const extractions = [];
    for (const doc of documents) {
      let latest = await Extraction.findOne({
        documentId: doc._id,
        status: "COMPLETED",
      }).sort({ extractionVersion: -1 });

      if (!latest) {
        latest = await runExtractionPipeline(doc);
      }
      extractions.push({ ...latest.toObject(), documentId: doc });
    }

    analysis.extractionIds = extractions.map((e) => e._id);

    const { findings: drafts, comparisonSummary } =
      await comparePropertyExtractions({
        property,
        documents,
        extractions,
      });

    const scoring = calculatePrototypeRiskScore(drafts);
    const aiSummary = await generateAnalysisAiSummary({
      property,
      documentsCount: documents.length,
      findings: scoring.scoredFindings,
      riskScore: scoring.riskScore,
      riskLevel: scoring.riskLevel,
      comparisonSummary,
    });

    await Finding.deleteMany({ analysisId: analysis._id });

    const findingDocs = scoring.scoredFindings.map((f) => ({
      userId: analysis.userId,
      propertyId: property._id,
      analysisId: analysis._id,
      findingType: f.findingType,
      category: f.category,
      title: f.title,
      description: f.description,
      severity: f.severity,
      status: "OPEN",
      affectedDocumentIds: f.affectedDocumentIds || [],
      fieldName: f.fieldName || null,
      expectedValue: f.expectedValue || null,
      detectedValue: f.detectedValue || null,
      evidence: f.evidence || [],
      confidence: f.confidence ?? null,
      scoreContribution: f.scoreContribution ?? 0,
      dedupKey: f.dedupKey || null,
      recommendation: f.recommendation || null,
    }));

    if (findingDocs.length > 0) {
      await Finding.insertMany(findingDocs, { ordered: false });
    }

    analysis.totalFindings = scoring.totalFindings;
    analysis.criticalRiskCount = scoring.criticalRiskCount;
    analysis.highRiskCount = scoring.highRiskCount;
    analysis.mediumRiskCount = scoring.mediumRiskCount;
    analysis.lowRiskCount = scoring.lowRiskCount;
    analysis.riskScore = scoring.riskScore;
    analysis.riskLevel = scoring.riskLevel;
    analysis.comparisonSummary = comparisonSummary;
    analysis.aiSummary = aiSummary;
    analysis.recommendations = scoring.recommendations;
    analysis.analysisStatus = "COMPLETED";
    await analysis.save();

    property.status = "ANALYZED";
    property.latestAnalysisId = analysis._id;
    await property.save();

    await logAdminAction({
      adminId: req.user._id,
      actionType: "ANALYSIS_RETRY",
      targetType: "ANALYSIS",
      targetId: analysis._id,
      outcome: "SUCCESS",
      reason: req.body?.reason || "Retried failed analysis job",
      req,
    });

    return sendSuccess(res, 200, "Analysis retried and completed", {
      analysis,
    });
  } catch (err) {
    analysis.analysisStatus = "FAILED";
    analysis.errorMessage = err.message || "Retry failed";
    await analysis.save();

    await logAdminAction({
      adminId: req.user._id,
      actionType: "ANALYSIS_RETRY",
      targetType: "ANALYSIS",
      targetId: analysis._id,
      outcome: "FAILED",
      reason: err.message,
      req,
    });
    throw err;
  }
});

// ─── 7. Findings & Risk Monitoring ────────────────────────────────────────────

export const getAdminFindings = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const { search, severity, findingType, status, category } = req.query;

  const filter = {};
  if (severity) filter.severity = severity;
  if (findingType) filter.findingType = findingType;
  if (status) filter.status = status;
  if (category) filter.category = category;

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const [findings, total, categoryBreakdown] = await Promise.all([
    Finding.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("propertyId", "propertyName state district")
      .populate("analysisId", "analysisNumber riskScore riskLevel")
      .populate("reviewedBy", "name email"),
    Finding.countDocuments(filter),
    Finding.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { _id: 0, category: "$_id", count: 1 } },
    ]),
  ]);

  return sendSuccess(res, 200, "Findings retrieved", {
    findings,
    categoryBreakdown,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

export const getAdminFindingById = asyncHandler(async (req, res) => {
  const finding = await Finding.findById(req.params.id)
    .populate("propertyId", "propertyName state district")
    .populate("analysisId", "analysisNumber riskScore riskLevel")
    .populate("affectedDocumentIds", "documentName documentType")
    .populate("reviewedBy", "name email role");

  if (!finding) {
    return sendError(res, 404, "Finding not found");
  }

  return sendSuccess(res, 200, "Finding details retrieved", { finding });
});

export const reviewAdminFinding = asyncHandler(async (req, res) => {
  const finding = await Finding.findById(req.params.id);
  if (!finding) {
    return sendError(res, 404, "Finding not found");
  }

  const previousStatus = finding.status;
  // Preserve original finding text, severity, and scoreContribution intact
  finding.status = req.body.status;
  finding.reviewedBy = req.user._id;
  finding.reviewedAt = new Date();
  if (req.body.reviewNote !== undefined) {
    finding.reviewNote = req.body.reviewNote || null;
  }
  await finding.save();

  await logAdminAction({
    adminId: req.user._id,
    actionType: "FINDING_REVIEWED",
    targetType: "FINDING",
    targetId: finding._id,
    outcome: "SUCCESS",
    reason: req.body.reviewNote || `Status changed from ${previousStatus} to ${finding.status}`,
    metadata: {
      previousStatus,
      newStatus: finding.status,
      analysisId: finding.analysisId,
    },
    req,
  });

  return sendSuccess(
    res,
    200,
    "Finding review status updated (original finding & risk score preserved)",
    { finding }
  );
});

// ─── 8. Reports Management ────────────────────────────────────────────────────

export const getAdminReports = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const { search, startDate, endDate, status } = req.query;

  const filter = {};
  if (status) {
    filter.analysisStatus = status;
  } else {
    filter.analysisStatus = { $in: ["COMPLETED", "FAILED"] };
  }

  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) filter.createdAt.$lte = new Date(endDate);
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    const matchingProps = await Property.find({ propertyName: regex }).select("_id");
    filter.$or = [
      { analysisNumber: regex },
      { propertyId: { $in: matchingProps.map((p) => p._id) } },
    ];
  }

  const [analyses, total] = await Promise.all([
    Analysis.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("propertyId", "propertyName state district")
      .populate("userId", "name email")
      .select(
        "analysisNumber analysisStatus riskScore riskLevel totalFindings totalDocuments errorMessage completedAt createdAt propertyId userId"
      )
      .lean(),
    Analysis.countDocuments(filter),
  ]);

  const reports = analyses.map((a) => ({
    _id: a._id,
    reportNumber: `REP-${a.analysisNumber}`,
    analysisNumber: a.analysisNumber,
    reportStatus:
      a.analysisStatus === "COMPLETED"
        ? "READY"
        : a.analysisStatus === "FAILED"
        ? "FAILED"
        : "PENDING",
    analysisStatus: a.analysisStatus,
    riskScore: a.riskScore,
    riskLevel: a.riskLevel,
    totalFindings: a.totalFindings,
    totalDocuments: a.totalDocuments,
    errorMessage: a.errorMessage || null,
    property: a.propertyId,
    user: a.userId,
    generatedAt: a.completedAt || a.createdAt,
  }));

  return sendSuccess(res, 200, "Reports retrieved", {
    reports,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

export const regenerateAdminReport = asyncHandler(async (req, res) => {
  const analysis = await Analysis.findById(req.params.id);
  if (!analysis) {
    return sendError(res, 404, "Analysis not found");
  }

  if (analysis.analysisStatus !== "COMPLETED") {
    return sendError(
      res,
      400,
      `Cannot generate report when analysis status is '${analysis.analysisStatus}'.`
    );
  }

  const reportNumber = `REP-${analysis.analysisNumber}`;

  await logAdminAction({
    adminId: req.user._id,
    actionType: "REPORT_REGENERATED",
    targetType: "REPORT",
    targetId: analysis._id,
    outcome: "SUCCESS",
    reason: req.body?.reason || "Report regenerated by administrator",
    metadata: { reportNumber, analysisNumber: analysis.analysisNumber },
    req,
  });

  return sendSuccess(res, 200, "Report regenerated successfully", {
    reportId: analysis._id,
    reportNumber,
    downloadPath: `/api/admin/reports/${analysis._id}/download`,
    generatedAt: new Date().toISOString(),
    disclaimer: REPORT_LEGAL_DISCLAIMER,
  });
});

export const downloadAdminReport = asyncHandler(async (req, res) => {
  const analysis = await Analysis.findById(req.params.id);
  if (!analysis) {
    return sendError(res, 404, "Analysis not found");
  }

  if (analysis.analysisStatus !== "COMPLETED") {
    return sendError(res, 400, "Analysis must be COMPLETED to download report.");
  }

  const [property, ownerUser, documents, findings] = await Promise.all([
    Property.findById(analysis.propertyId),
    User.findById(analysis.userId).select("name email accountType businessName"),
    Document.find({ _id: { $in: analysis.documentIds } }).setOptions({
      includeDeleted: true,
    }),
    Finding.find({ analysisId: analysis._id })
      .populate("affectedDocumentIds", "documentName documentType")
      .sort({ scoreContribution: -1, createdAt: 1 }),
  ]);

  if (!property) {
    return sendError(res, 404, "Associated property not found");
  }

  const reportNumber = `REP-${analysis.analysisNumber}`;
  const pdfBuffer = await generateDueDiligencePdfBuffer({
    reportNumber,
    generatedAt: new Date(),
    user: ownerUser || req.user,
    property,
    documents,
    analysis,
    findings,
  });

  await logAdminAction({
    adminId: req.user._id,
    actionType: "REPORT_REGENERATED",
    targetType: "REPORT",
    targetId: analysis._id,
    outcome: "SUCCESS",
    reason: "Admin downloaded due diligence PDF report",
    metadata: { reportNumber },
    req,
  });

  const safeFilename = `PropertyGuard-Report-${analysis.analysisNumber}.pdf`;
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Length", pdfBuffer.length);
  res.setHeader("Content-Disposition", `attachment; filename="${safeFilename}"`);
  return res.send(pdfBuffer);
});

// ─── 9. System Monitoring ─────────────────────────────────────────────────────

export const getAdminSystemHealth = asyncHandler(async (req, res) => {
  const dbStatus = getDbStatus();

  let cloudinaryStatus = {
    configured: isCloudinaryConfigured(),
    reachable: false,
    message: "Not configured",
  };

  if (cloudinaryStatus.configured) {
    try {
      ensureCloudinaryConfigured();
      await cloudinary.api.ping();
      cloudinaryStatus = {
        configured: true,
        reachable: true,
        message: "Connected",
      };
    } catch (err) {
      cloudinaryStatus = {
        configured: true,
        reachable: false,
        message: err.message || "Ping failed",
      };
    }
  }

  const aiConfigured = Boolean(process.env.GROQ_API_KEY);
  const storageAgg = await Document.aggregate([
    { $match: { isDeleted: false } },
    {
      $group: {
        _id: null,
        totalBytes: { $sum: "$fileSize" },
        totalFiles: { $sum: 1 },
      },
    },
  ]);

  const storageUsage = storageAgg[0] || { totalBytes: 0, totalFiles: 0 };

  return sendSuccess(res, 200, "System health retrieved", {
    system: {
      backendStatus: dbStatus.connected ? "UP" : "DEGRADED",
      environment: process.env.NODE_ENV || "development",
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      database: dbStatus,
      cloudinary: cloudinaryStatus,
      ai: {
        provider: "Groq",
        configured: aiConfigured,
        model: getGroqModel(),
      },
      errorMetrics: getSystemErrorMetrics(),
      storageUsage: {
        totalFiles: storageUsage.totalFiles,
        totalBytes: storageUsage.totalBytes,
      },
    },
  });
});

// ─── 10. Activity Logs ────────────────────────────────────────────────────────

export const getAdminActivityLogs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const { search, actionType, outcome, targetType, adminId, startDate, endDate } =
    req.query;

  const filter = {};
  if (actionType) filter.actionType = actionType;
  if (outcome) filter.outcome = outcome;
  if (targetType) filter.targetType = targetType;
  if (adminId) filter.adminId = adminId;

  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) filter.createdAt.$lte = new Date(endDate);
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [
      { reason: regex },
      { actionType: regex },
      { targetType: regex },
      { targetId: regex },
    ];
  }

  const [logs, total] = await Promise.all([
    AdminActivityLog.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("adminId", "name email role"),
    AdminActivityLog.countDocuments(filter),
  ]);

  return sendSuccess(res, 200, "Admin activity logs retrieved", {
    logs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

// ─── 11. Admin Settings ───────────────────────────────────────────────────────

const getOrCreateGlobalSetting = async () => {
  let setting = await AdminSetting.findOne({ key: "GLOBAL_CONFIG" });
  if (!setting) {
    setting = await AdminSetting.create({
      key: "GLOBAL_CONFIG",
      maxFileSizeMb: Number(process.env.MAX_FILE_SIZE_MB) || 10,
      allowRegistrations: true,
      maintenanceNotice: "",
    });
  }
  return setting;
};

export const getAdminSettings = asyncHandler(async (req, res) => {
  const setting = await getOrCreateGlobalSetting();

  return sendSuccess(res, 200, "Admin settings retrieved", {
    admin: req.user.toSafeObject(),
    settings: {
      maxFileSizeMb: setting.maxFileSizeMb,
      allowRegistrations: setting.allowRegistrations,
      maintenanceNotice: setting.maintenanceNotice,
      supportedFileTypes: ALLOWED_MIME_TYPES,
      aiProvider: "Groq",
      aiModel: getGroqModel(),
      environment: process.env.NODE_ENV || "development",
      updatedAt: setting.updatedAt,
    },
  });
});

export const updateAdminSettings = asyncHandler(async (req, res) => {
  const setting = await getOrCreateGlobalSetting();
  const { maxFileSizeMb, allowRegistrations, maintenanceNotice } = req.body;

  if (maxFileSizeMb !== undefined) setting.maxFileSizeMb = Number(maxFileSizeMb);
  if (allowRegistrations !== undefined) {
    setting.allowRegistrations = Boolean(allowRegistrations);
  }
  if (maintenanceNotice !== undefined) {
    setting.maintenanceNotice = maintenanceNotice || "";
  }
  setting.updatedBy = req.user._id;
  await setting.save();

  await logAdminAction({
    adminId: req.user._id,
    actionType: "SETTINGS_UPDATED",
    targetType: "SETTING",
    targetId: setting._id,
    outcome: "SUCCESS",
    reason: "Updated non-sensitive platform configuration",
    metadata: {
      maxFileSizeMb: setting.maxFileSizeMb,
      allowRegistrations: setting.allowRegistrations,
    },
    req,
  });

  return sendSuccess(res, 200, "Settings updated successfully", {
    settings: {
      maxFileSizeMb: setting.maxFileSizeMb,
      allowRegistrations: setting.allowRegistrations,
      maintenanceNotice: setting.maintenanceNotice,
      supportedFileTypes: ALLOWED_MIME_TYPES,
      aiProvider: "Groq",
      aiModel: getGroqModel(),
      environment: process.env.NODE_ENV || "development",
      updatedAt: setting.updatedAt,
    },
  });
});

// ─── 11. Database Backup & Recovery ───────────────────────────────────────────

export const getAdminBackups = asyncHandler(async (req, res) => {
  const backups = await DatabaseBackup.find({})
    .populate("triggeredBy", "name email role")
    .sort({ createdAt: -1 })
    .limit(30)
    .lean();

  return sendSuccess(res, 200, "Database backup history retrieved", {
    backups,
  });
});

export const exportAdminBackup = asyncHandler(async (req, res) => {
  const { record, payloadString } = await createDatabaseBackup({
    triggeredBy: req.user._id,
    source: "ADMIN_UI",
    notes: req.body?.notes || "Manual backup exported via Admin Console",
  });

  await logAdminAction({
    adminId: req.user._id,
    actionType: "BACKUP_EXPORT",
    targetType: "DATABASE",
    targetId: record._id,
    outcome: "SUCCESS",
    reason: `Exported ${record.totalDocuments} records (${record.backupName})`,
    metadata: {
      sizeBytes: record.sizeBytes,
      checksumSha256: record.checksumSha256,
    },
    req,
  });

  res.setHeader("Content-Type", "application/json");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${record.backupName}"`
  );
  res.setHeader("X-Backup-Checksum", record.checksumSha256);
  return res.status(200).send(payloadString);
});

export const restoreAdminBackup = asyncHandler(async (req, res) => {
  const { snapshot, dryRun = true, notes = null } = req.body;

  const result = await restoreDatabaseBackup({
    snapshot,
    dryRun: Boolean(dryRun),
    triggeredBy: req.user._id,
    notes,
  });

  if (!dryRun) {
    await logAdminAction({
      adminId: req.user._id,
      actionType: "BACKUP_RESTORE",
      targetType: "DATABASE",
      outcome: "SUCCESS",
      reason: notes || "Database snapshot restored via Admin Console",
      metadata: { checksumSha256: result.checksumSha256 },
      req,
    });
  }

  return sendSuccess(
    res,
    200,
    dryRun
      ? "Backup snapshot verified (dry run — no data modified)"
      : "Backup snapshot restored successfully",
    result
  );
});
