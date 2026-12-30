import express from "express";
import {
  createOrder,
  getPaymentHistory,
  getPlans,
  handleWebhook,
  verifyPayment,
} from "../controllers/paymentController.js";
import { protect } from "../middleware/authMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import {
  createPaymentOrderValidator,
  verifyPaymentValidator,
} from "../utils/validators.js";

const router = express.Router();

router.get("/plans", getPlans);
router.post("/webhook", handleWebhook);

router.post(
  "/create-order",
  protect,
  createPaymentOrderValidator,
  validate,
  createOrder
);
router.post(
  "/verify",
  protect,
  verifyPaymentValidator,
  validate,
  verifyPayment
);
router.get("/history", protect, getPaymentHistory);

export default router;
