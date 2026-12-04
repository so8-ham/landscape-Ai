import express from "express";
import {
  analyzeProperty,
  getAnalysisById,
  getAnalysisFindings,
  getPropertyAnalyses,
} from "../controllers/analysisController.js";
import { protect } from "../middleware/authMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import {
  analyzePropertyValidator,
  findingsQueryValidator,
  validateObjectIdParam,
} from "../utils/validators.js";

const router = express.Router();

router.post(
  "/properties/:id/analyze",
  protect,
  validateObjectIdParam("id"),
  analyzePropertyValidator,
  validate,
  analyzeProperty
);

router.get(
  "/properties/:id/analyses",
  protect,
  validateObjectIdParam("id"),
  validate,
  getPropertyAnalyses
);

router.get(
  "/analyses/:id",
  protect,
  validateObjectIdParam("id"),
  validate,
  getAnalysisById
);

router.get(
  "/analyses/:id/findings",
  protect,
  validateObjectIdParam("id"),
  findingsQueryValidator,
  validate,
  getAnalysisFindings
);

export default router;
