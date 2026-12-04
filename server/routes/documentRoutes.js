import express from "express";
import {
  deleteDocument,
  downloadDocument,
  getDocumentById,
  getPropertyDocuments,
  updateDocumentType,
  uploadDocuments,
} from "../controllers/documentController.js";
import { protect } from "../middleware/authMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import {
  uploadDocumentFiles,
  validateUploadedFileSignatures,
} from "../middleware/uploadMiddleware.js";
import {
  updateDocumentTypeValidator,
  validateObjectIdParam,
} from "../utils/validators.js";

const router = express.Router();

// Property-scoped document routes
router.post(
  "/properties/:id/documents",
  protect,
  validateObjectIdParam("id"),
  validate,
  uploadDocumentFiles,
  validateUploadedFileSignatures,
  uploadDocuments
);

router.get(
  "/properties/:id/documents",
  protect,
  validateObjectIdParam("id"),
  validate,
  getPropertyDocuments
);

// Document-scoped routes
router.get(
  "/documents/:id",
  protect,
  validateObjectIdParam("id"),
  validate,
  getDocumentById
);

router.put(
  "/documents/:id",
  protect,
  validateObjectIdParam("id"),
  updateDocumentTypeValidator,
  validate,
  updateDocumentType
);

router.delete(
  "/documents/:id",
  protect,
  validateObjectIdParam("id"),
  validate,
  deleteDocument
);

router.get(
  "/documents/:id/download",
  protect,
  validateObjectIdParam("id"),
  validate,
  downloadDocument
);

export default router;
