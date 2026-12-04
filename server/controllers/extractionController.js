import Document from "../models/Document.js";
import Extraction from "../models/Extraction.js";
import asyncHandler from "../utils/asyncHandler.js";
import { LEGAL_DISCLAIMER, sendError, sendSuccess } from "../utils/apiResponse.js";
import { performDocumentOcr } from "../services/ocrService.js";
import { classifyDocumentText } from "../services/documentClassificationService.js";
import { extractStructuredFields } from "../services/aiExtractionService.js";

const verifyDocumentAccess = async (documentId, user) => {
  const document = await Document.findById(documentId);
  if (!document) {
    return { error: { status: 404, message: "Document not found" } };
  }
  const isOwner = document.userId.toString() === user._id.toString();
  if (!isOwner && user.role !== "ADMIN") {
    return {
      error: {
        status: 403,
        message: "Access denied. You do not have permission for this document.",
      },
    };
  }
  return { document };
};

/**
 * Reusable extraction pipeline for both HTTP endpoint and Analysis workflow.
 * Never overwrites older Extraction versions; always creates version + 1.
 */
export const runExtractionPipeline = async (
  document,
  { forceOcr = false, language = "eng" } = {}
) => {
  const latestExtraction = await Extraction.findOne({
    documentId: document._id,
  }).sort({ extractionVersion: -1 });

  const nextVersion = latestExtraction
    ? latestExtraction.extractionVersion + 1
    : 1;

  // Create immutable new Extraction record in PROCESSING state
  const extraction = await Extraction.create({
    userId: document.userId,
    propertyId: document.propertyId,
    documentId: document._id,
    extractionVersion: nextVersion,
    status: "PROCESSING",
    ocrLanguage: language,
  });

  await Document.findByIdAndUpdate(document._id, {
    processingStatus: "PROCESSING",
  });

  try {
    let ocrResult;

    // Reuse completed OCR from prior version unless forceOcr=true
    if (
      !forceOcr &&
      latestExtraction &&
      latestExtraction.rawText &&
      document.ocrStatus === "COMPLETED"
    ) {
      ocrResult = {
        rawText: latestExtraction.rawText,
        pageTexts: latestExtraction.pageTexts || [],
        pageCount: document.pageCount || latestExtraction.pageTexts?.length || 1,
        ocrLanguage: latestExtraction.ocrLanguage || language,
      };
    } else {
      ocrResult = await performDocumentOcr(document, language);
    }

    const classification = await classifyDocumentText(
      ocrResult.rawText,
      document.documentType
    );

    const structured = await extractStructuredFields({
      rawText: ocrResult.rawText,
      pageTexts: ocrResult.pageTexts,
      documentCategory: classification.documentCategory,
      pageCount: ocrResult.pageCount,
    });

    extraction.rawText = ocrResult.rawText;
    extraction.pageTexts = ocrResult.pageTexts;
    extraction.ocrLanguage = ocrResult.ocrLanguage;
    extraction.documentCategory = structured.documentCategory;
    extraction.classificationConfidence = classification.confidence;
    extraction.ownerNames = structured.ownerNames;
    extraction.sellerNames = structured.sellerNames;
    extraction.buyerNames = structured.buyerNames;
    extraction.surveyNumber = structured.surveyNumber;
    extraction.plotNumber = structured.plotNumber;
    extraction.khataNumber = structured.khataNumber;
    extraction.khasraNumber = structured.khasraNumber;
    extraction.khatianNumber = structured.khatianNumber;
    extraction.propertyArea = structured.propertyArea;
    extraction.areaUnit = structured.areaUnit;
    extraction.registrationNumber = structured.registrationNumber;
    extraction.registrationDate = structured.registrationDate;
    extraction.documentDate = structured.documentDate;
    extraction.issuingAuthority = structured.issuingAuthority;
    extraction.extractedFields = structured.extractedFields;
    extraction.fieldConfidence = structured.fieldConfidence;
    extraction.pageReferences = structured.pageReferences;
    extraction.aiModel = structured.aiModel;
    extraction.status = "COMPLETED";
    await extraction.save();

    const docUpdates = { processingStatus: "COMPLETED" };
    if (
      document.documentType === "OTHER" &&
      structured.documentCategory !== "OTHER" &&
      classification.confidence >= 0.65
    ) {
      docUpdates.documentType = structured.documentCategory;
    }
    await Document.findByIdAndUpdate(document._id, docUpdates);

    return extraction;
  } catch (error) {
    extraction.status = "FAILED";
    extraction.errorMessage = error.message || "Extraction failed";
    await extraction.save();

    await Document.findByIdAndUpdate(document._id, {
      processingStatus: "FAILED",
    });

    throw error;
  }
};

/**
 * @desc    Run OCR + Groq AI classification & extraction on a document
 * @route   POST /api/documents/:id/extract
 * @access  Private
 */
export const extractDocument = asyncHandler(async (req, res) => {
  const { document, error } = await verifyDocumentAccess(
    req.params.id,
    req.user
  );
  if (error) {
    return sendError(res, error.status, error.message);
  }

  const forceOcr = req.body?.forceOcr === true || req.query?.forceOcr === "true";
  const language = req.body?.language || "eng";

  const extraction = await runExtractionPipeline(document, {
    forceOcr,
    language,
  });

  return sendSuccess(res, 201, "Document OCR and AI extraction completed", {
    extraction,
    disclaimer: LEGAL_DISCLAIMER,
  });
});

/**
 * @desc    Get all extraction versions for a document
 * @route   GET /api/documents/:id/extractions
 * @access  Private
 */
export const getDocumentExtractions = asyncHandler(async (req, res) => {
  const { document, error } = await verifyDocumentAccess(
    req.params.id,
    req.user
  );
  if (error) {
    return sendError(res, error.status, error.message);
  }

  const extractions = await Extraction.find({ documentId: document._id }).sort({
    extractionVersion: -1,
  });

  return sendSuccess(res, 200, "Document extractions retrieved successfully", {
    count: extractions.length,
    extractions,
  });
});

/**
 * @desc    Get a single extraction by ID
 * @route   GET /api/extractions/:id
 * @access  Private
 */
export const getExtractionById = asyncHandler(async (req, res) => {
  const extraction = await Extraction.findById(req.params.id).populate(
    "documentId",
    "documentName documentType mimeType pageCount"
  );

  if (!extraction) {
    return sendError(res, 404, "Extraction record not found");
  }

  const isOwner = extraction.userId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "ADMIN") {
    return sendError(
      res,
      403,
      "Access denied. You do not have permission to view this extraction."
    );
  }

  return sendSuccess(res, 200, "Extraction retrieved successfully", {
    extraction,
  });
});
