import Analysis from "../models/Analysis.js";
import Property from "../models/Property.js";
import Document from "../models/Document.js";
import Finding from "../models/Finding.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendError, sendSuccess } from "../utils/apiResponse.js";
import {
  generateDueDiligencePdfBuffer,
  REPORT_LEGAL_DISCLAIMER,
} from "../services/pdfReportService.js";

const buildReportNumber = (analysisNumber) => `REP-${analysisNumber}`;

const loadVerifiedReportContext = async (analysisId, user) => {
  const analysis = await Analysis.findById(analysisId);
  if (!analysis) {
    return { error: { status: 404, message: "Analysis not found" } };
  }

  const isOwner = analysis.userId.toString() === user._id.toString();
  if (!isOwner && user.role !== "ADMIN") {
    return {
      error: {
        status: 403,
        message: "Access denied. You can only access reports for your own properties.",
      },
    };
  }

  if (analysis.analysisStatus !== "COMPLETED") {
    return {
      error: {
        status: 400,
        message: `Cannot generate report while analysis status is '${analysis.analysisStatus}'.`,
      },
    };
  }

  const [property, documents, findings] = await Promise.all([
    Property.findById(analysis.propertyId),
    Document.find({ _id: { $in: analysis.documentIds } }).setOptions({
      includeDeleted: true,
    }),
    Finding.find({ analysisId: analysis._id })
      .populate("affectedDocumentIds", "documentName documentType")
      .sort({ scoreContribution: -1, createdAt: 1 }),
  ]);

  if (!property) {
    return { error: { status: 404, message: "Associated property not found" } };
  }

  return {
    analysis,
    property,
    documents,
    findings,
  };
};

/**
 * @desc    Prepare and return PDF due diligence report metadata & download endpoint
 * @route   POST /api/analyses/:id/report
 * @access  Private
 */
export const generateReport = asyncHandler(async (req, res) => {
  const ctx = await loadVerifiedReportContext(req.params.id, req.user);
  if (ctx.error) {
    return sendError(res, ctx.error.status, ctx.error.message);
  }

  const reportNumber = buildReportNumber(ctx.analysis.analysisNumber);

  return sendSuccess(res, 200, "Due diligence PDF report is ready for download", {
    reportId: ctx.analysis._id,
    reportNumber,
    analysisId: ctx.analysis._id,
    analysisNumber: ctx.analysis.analysisNumber,
    downloadPath: `/api/reports/${ctx.analysis._id}/download`,
    generatedAt: new Date().toISOString(),
    disclaimer: REPORT_LEGAL_DISCLAIMER,
  });
});

/**
 * @desc    Download generated PDF due diligence report
 * @route   GET /api/reports/:id/download
 * @access  Private
 */
export const downloadReport = asyncHandler(async (req, res) => {
  const ctx = await loadVerifiedReportContext(req.params.id, req.user);
  if (ctx.error) {
    return sendError(res, ctx.error.status, ctx.error.message);
  }

  const reportNumber = buildReportNumber(ctx.analysis.analysisNumber);

  const pdfBuffer = await generateDueDiligencePdfBuffer({
    reportNumber,
    generatedAt: new Date(),
    user: req.user,
    property: ctx.property,
    documents: ctx.documents,
    analysis: ctx.analysis,
    findings: ctx.findings,
  });

  const safeFilename = `PropertyGuard-Report-${ctx.analysis.analysisNumber}.pdf`;
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Length", pdfBuffer.length);
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${safeFilename}"`
  );

  return res.send(pdfBuffer);
});
