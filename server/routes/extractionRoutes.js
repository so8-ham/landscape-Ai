import express from "express";
import {
  extractDocument,
  getDocumentExtractions,
  getExtractionById,
} from "../controllers/extractionController.js";
import { protect } from "../middleware/authMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import { validateObjectIdParam } from "../utils/validators.js";

const router = express.Router();

router.post(
  "/documents/:id/extract",
  protect,
  validateObjectIdParam("id"),
  validate,
  extractDocument
);

router.get(
  "/documents/:id/extractions",
  protect,
  validateObjectIdParam("id"),
  validate,
  getDocumentExtractions
);

router.get(
  "/extractions/:id",
  protect,
  validateObjectIdParam("id"),
  validate,
  getExtractionById
);

export default router;
