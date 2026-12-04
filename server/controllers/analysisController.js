import { v4 as uuidv4 } from "uuid";

import Property from "../models/Property.js";
import Document from "../models/Document.js";
import Extraction from "../models/Extraction.js";
import Analysis from "../models/Analysis.js";
import Finding from "../models/Finding.js";
import asyncHandler from "../utils/asyncHandler.js";
import { LEGAL_DISCLAIMER, sendError, sendSuccess } from "../utils/apiResponse.js";
import { runExtractionPipeline } from "../controllers/extractionController.js";
import {
  comparePropertyExtractions,
  generateAnalysisAiSummary,
} from "../services/comparisonService.js";
import { calculatePrototypeRiskScore } from "../services/riskScoringService.js";

const ANALYSIS_ALGORITHM_VERSION = 1;

const generateAnalysisNumber = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = uuidv4().slice(0, 6).toUpperCase();
  return `ANL-${datePart}-${suffix}`;
};

const verifyPropertyAccess = async (propertyId, user) => {
  const property = await Property.findById(propertyId);
  if (!property) {
    return { error: { status: 404, message: "Property not found" } };
  }
  const isOwner = property.userId.toString() === user._id.toString();
  if (!isOwner && user.role !== "ADMIN") {
    return {
      error: {
        status: 403,
        message: "Access denied. You do not have permission for this property.",
      },
    };
  }
  return { property };
};

/**
 * @desc    Run complete property document analysis workflow
 * @route   POST /api/properties/:id/analyze
 * @access  Private
 */
export const analyzeProperty = asyncHandler(async (req, res) => {
  const { property, error } = await verifyPropertyAccess(
    req.params.id,
    req.user
  );
  if (error) {
    return sendError(res, error.status, error.message);
  }

  const requestedDocIds = req.body?.documentIds;
  const docQuery = { propertyId: property._id };
  if (Array.isArray(requestedDocIds) && requestedDocIds.length > 0) {
    docQuery._id = { $in: requestedDocIds };
  }

  const documents = await Document.find(docQuery).sort({ createdAt: 1 });
  if (documents.length === 0) {
    return sendError(
      res,
      400,
      "No valid documents found for this property. Please upload documents before running analysis."
    );
  }

  const analysis = await Analysis.create({
    userId: req.user._id,
    propertyId: property._id,
    analysisNumber: generateAnalysisNumber(),
    documentIds: documents.map((d) => d._id),
    extractionIds: [],
    analysisStatus: "PROCESSING",
    totalDocuments: documents.length,
    analysisVersion: ANALYSIS_ALGORITHM_VERSION,
  });

  property.status = "PROCESSING";
  await property.save();

  try {
    // Retrieve latest completed extraction per document (or run extraction pipeline if pending)
    const extractions = [];
    for (const doc of documents) {
      let latestCompleted = await Extraction.findOne({
        documentId: doc._id,
        status: "COMPLETED",
      }).sort({ extractionVersion: -1 });

      if (!latestCompleted) {
        latestCompleted = await runExtractionPipeline(doc);
      }

      extractions.push({
        ...latestCompleted.toObject(),
        documentId: doc,
      });
    }

    analysis.extractionIds = extractions.map((e) => e._id);

    // Run deterministic cross-document comparison
    const { findings: findingDrafts, comparisonSummary } =
      await comparePropertyExtractions({
        property,
        documents,
        extractions,
      });

    // Calculate deterministic prototype risk score (separate from AI)
    const scoringResult = calculatePrototypeRiskScore(findingDrafts);

    // Optional plain-language explanation via Groq (never alters score)
    const aiSummary = await generateAnalysisAiSummary({
      property,
      documentsCount: documents.length,
      findings: scoringResult.scoredFindings,
      riskScore: scoringResult.riskScore,
      riskLevel: scoringResult.riskLevel,
      comparisonSummary,
    });

    // Save findings cleanly without duplicates
    const findingDocs = scoringResult.scoredFindings.map((f) => ({
      userId: req.user._id,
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

    const savedFindings =
      findingDocs.length > 0
        ? await Finding.insertMany(findingDocs, { ordered: false })
        : [];

    analysis.totalFindings = scoringResult.totalFindings;
    analysis.criticalRiskCount = scoringResult.criticalRiskCount;
    analysis.highRiskCount = scoringResult.highRiskCount;
    analysis.mediumRiskCount = scoringResult.mediumRiskCount;
    analysis.lowRiskCount = scoringResult.lowRiskCount;
    analysis.riskScore = scoringResult.riskScore;
    analysis.riskLevel = scoringResult.riskLevel;
    analysis.comparisonSummary = comparisonSummary;
    analysis.aiSummary = aiSummary;
    analysis.recommendations = scoringResult.recommendations;
    analysis.analysisStatus = "COMPLETED";
    await analysis.save();

    property.status = "ANALYZED";
    property.latestAnalysisId = analysis._id;
    await property.save();

    return sendSuccess(res, 201, "Property analysis completed successfully", {
      analysis,
      scoreExplanation: scoringResult.explanation,
      findings: savedFindings,
      disclaimer: LEGAL_DISCLAIMER,
    });
  } catch (err) {
    analysis.analysisStatus = "FAILED";
    analysis.errorMessage = err.message || "Property analysis failed";
    await analysis.save();

    property.status = "DRAFT";
    await property.save();

    throw err;
  }
});

/**
 * @desc    Get analysis history for a property
 * @route   GET /api/properties/:id/analyses
 * @access  Private
 */
export const getPropertyAnalyses = asyncHandler(async (req, res) => {
  const { property, error } = await verifyPropertyAccess(
    req.params.id,
    req.user
  );
  if (error) {
    return sendError(res, error.status, error.message);
  }

  const analyses = await Analysis.find({ propertyId: property._id }).sort({
    createdAt: -1,
  });

  return sendSuccess(res, 200, "Property analyses retrieved successfully", {
    count: analyses.length,
    analyses,
  });
});

/**
 * @desc    Get a single analysis status and summary by ID
 * @route   GET /api/analyses/:id
 * @access  Private
 */
export const getAnalysisById = asyncHandler(async (req, res) => {
  const analysis = await Analysis.findById(req.params.id)
    .populate("propertyId", "propertyName propertyType state district status")
    .populate("documentIds", "documentName documentType mimeType processingStatus ocrStatus");

  if (!analysis) {
    return sendError(res, 404, "Analysis not found");
  }

  const isOwner = analysis.userId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "ADMIN") {
    return sendError(
      res,
      403,
      "Access denied. You do not have permission to view this analysis."
    );
  }

  return sendSuccess(res, 200, "Analysis retrieved successfully", {
    analysis,
    disclaimer: LEGAL_DISCLAIMER,
  });
});

/**
 * @desc    Get all findings for an analysis
 * @route   GET /api/analyses/:id/findings
 * @access  Private
 */
export const getAnalysisFindings = asyncHandler(async (req, res) => {
  const analysis = await Analysis.findById(req.params.id);
  if (!analysis) {
    return sendError(res, 404, "Analysis not found");
  }

  const isOwner = analysis.userId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "ADMIN") {
    return sendError(
      res,
      403,
      "Access denied. You do not have permission to view findings for this analysis."
    );
  }

  const filter = { analysisId: analysis._id };
  if (req.query.severity) filter.severity = req.query.severity;
  if (req.query.status) filter.status = req.query.status;

  const findings = await Finding.find(filter)
    .populate("affectedDocumentIds", "documentName documentType")
    .sort({ scoreContribution: -1, createdAt: 1 });

  return sendSuccess(res, 200, "Analysis findings retrieved successfully", {
    count: findings.length,
    findings,
  });
});
