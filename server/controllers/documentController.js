import { v4 as uuidv4 } from "uuid";

import Document from "../models/Document.js";
import Property from "../models/Property.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendError, sendSuccess } from "../utils/apiResponse.js";
import { DOCUMENT_TYPES } from "../utils/constants.js";
import {
  deleteFromCloudinary,
  ensureCloudinaryConfigured,
  generateSignedDownloadUrl,
  uploadBufferToCloudinary,
} from "../config/cloudinary.js";

const verifyPropertyOwnership = async (propertyId, user) => {
  const property = await Property.findById(propertyId);
  if (!property) {
    return { error: { status: 404, message: "Property not found" } };
  }
  const isOwner = property.userId.toString() === user._id.toString();
  if (!isOwner && user.role !== "ADMIN") {
    return {
      error: {
        status: 403,
        message: "Access denied. You do not own this property.",
      },
    };
  }
  return { property };
};

const verifyDocumentOwnership = async (documentId, user) => {
  const document = await Document.findById(documentId);
  if (!document) {
    return { error: { status: 404, message: "Document not found" } };
  }
  const isOwner = document.userId.toString() === user._id.toString();
  if (!isOwner && user.role !== "ADMIN") {
    return {
      error: {
        status: 403,
        message: "Access denied. You do not own this document.",
      },
    };
  }
  return { document };
};

const formatSafeDocument = (doc) => ({
  _id: doc._id,
  userId: doc.userId,
  propertyId: doc.propertyId,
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
});

/**
 * @desc    Upload one or more documents directly to Cloudinary private storage
 * @route   POST /api/properties/:id/documents
 * @access  Private
 */
export const uploadDocuments = asyncHandler(async (req, res) => {
  const files = req.uploadedFiles || [];

  const { property, error } = await verifyPropertyOwnership(
    req.params.id,
    req.user
  );
  if (error) {
    return sendError(res, error.status, error.message);
  }

  // Enforce Cloudinary configuration (no local disk fallback)
  ensureCloudinaryConfigured();

  const requestedDocType =
    req.body.documentType && DOCUMENT_TYPES.includes(req.body.documentType)
      ? req.body.documentType
      : "OTHER";

  const createdDocuments = [];

  for (const file of files) {
    const uploaded = await uploadBufferToCloudinary(file.buffer, {
      folder: `propertyguard/${req.user._id}/${property._id}`,
      publicId: `doc_${uuidv4()}`,
      mimeType: file.mimetype,
    });

    const doc = await Document.create({
      userId: req.user._id,
      propertyId: property._id,
      documentName: req.body.documentName || file.originalname,
      documentType: requestedDocType,
      fileUrl: uploaded.fileUrl,
      storageProvider: "Cloudinary",
      storageKey: uploaded.storageKey,
      cloudinaryResourceType: uploaded.cloudinaryResourceType,
      mimeType: file.mimetype,
      fileSize: file.size,
      pageCount: uploaded.pages,
      processingStatus: "UPLOADED",
      ocrStatus: "PENDING",
    });

    createdDocuments.push(formatSafeDocument(doc));
  }

  return sendSuccess(
    res,
    201,
    `${createdDocuments.length} document(s) uploaded securely to Cloudinary`,
    {
      documents: createdDocuments,
    }
  );
});

/**
 * @desc    List all documents belonging to a property
 * @route   GET /api/properties/:id/documents
 * @access  Private
 */
export const getPropertyDocuments = asyncHandler(async (req, res) => {
  const { property, error } = await verifyPropertyOwnership(
    req.params.id,
    req.user
  );
  if (error) {
    return sendError(res, error.status, error.message);
  }

  const documents = await Document.find({ propertyId: property._id }).sort({
    createdAt: -1,
  });

  return sendSuccess(res, 200, "Property documents retrieved successfully", {
    count: documents.length,
    documents: documents.map(formatSafeDocument),
  });
});

/**
 * @desc    Get single document metadata
 * @route   GET /api/documents/:id
 * @access  Private
 */
export const getDocumentById = asyncHandler(async (req, res) => {
  const { document, error } = await verifyDocumentOwnership(
    req.params.id,
    req.user
  );
  if (error) {
    return sendError(res, error.status, error.message);
  }

  return sendSuccess(res, 200, "Document retrieved successfully", {
    document: formatSafeDocument(document),
  });
});

/**
 * @desc    Update document type
 * @route   PUT /api/documents/:id
 * @access  Private
 */
export const updateDocumentType = asyncHandler(async (req, res) => {
  const { document, error } = await verifyDocumentOwnership(
    req.params.id,
    req.user
  );
  if (error) {
    return sendError(res, error.status, error.message);
  }

  document.documentType = req.body.documentType;
  if (req.body.documentName) {
    document.documentName = req.body.documentName.trim();
  }
  await document.save();

  return sendSuccess(res, 200, "Document updated successfully", {
    document: formatSafeDocument(document),
  });
});

/**
 * @desc    Soft-delete document and remove from Cloudinary
 * @route   DELETE /api/documents/:id
 * @access  Private
 */
export const deleteDocument = asyncHandler(async (req, res) => {
  const { document, error } = await verifyDocumentOwnership(
    req.params.id,
    req.user
  );
  if (error) {
    return sendError(res, error.status, error.message);
  }

  if (document.storageProvider === "Cloudinary" && document.storageKey) {
    await deleteFromCloudinary(
      document.storageKey,
      document.cloudinaryResourceType || "image"
    ).catch((err) => {
      console.warn(`Cloudinary delete warning: ${err.message}`);
    });
  }

  document.isDeleted = true;
  await document.save();

  return sendSuccess(res, 200, "Document deleted successfully", {
    deletedId: document._id,
  });
});

/**
 * @desc    Generate short-lived signed Cloudinary download URL
 * @route   GET /api/documents/:id/download
 * @access  Private
 */
export const downloadDocument = asyncHandler(async (req, res) => {
  const { document, error } = await verifyDocumentOwnership(
    req.params.id,
    req.user
  );
  if (error) {
    return sendError(res, error.status, error.message);
  }

  if (document.storageProvider === "Cloudinary" && document.storageKey) {
    const signedUrl = generateSignedDownloadUrl(document.storageKey, {
      resourceType: document.cloudinaryResourceType || "image",
      expiresInSeconds: 300,
      mimeType: document.mimeType,
    });

    if (req.query.redirect === "true") {
      return res.redirect(signedUrl);
    }

    return sendSuccess(res, 200, "Signed download URL generated", {
      downloadUrl: signedUrl,
      expiresInSeconds: 300,
      documentName: document.documentName,
      mimeType: document.mimeType,
    });
  }

  return sendError(res, 404, "Cloudinary storage reference is unavailable");
});
