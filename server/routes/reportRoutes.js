import express from "express";
import {
  downloadReport,
  generateReport,
} from "../controllers/reportController.js";
import { protect } from "../middleware/authMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import { validateObjectIdParam } from "../utils/validators.js";

const router = express.Router();

router.post(
  "/analyses/:id/report",
  protect,
  validateObjectIdParam("id"),
  validate,
  generateReport
);

router.get(
  "/reports/:id/download",
  protect,
  validateObjectIdParam("id"),
  validate,
  downloadReport
);

export default router;
