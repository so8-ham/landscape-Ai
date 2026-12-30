import crypto from "crypto";
import Payment from "../models/Payment.js";
import User from "../models/User.js";
import { getRazorpayClient, getRazorpayConfig } from "../config/razorpay.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendError, sendSuccess } from "../utils/apiResponse.js";
import { logAdminAction } from "../utils/adminLogger.js";

export const PAYMENT_PLANS = [
  {
    id: "BASIC_PACK",
    name: "Single Property Pack",
    amountInr: 499,
    amountPaise: 49900,
    credits: 3,
    description: "Ideal for individual buyers verifying 1–3 property dossiers.",
    features: [
      "3 Full AI Due Diligence Analyses",
      "OCR & Structured Deed Extraction",
      "Cross-Document Discrepancy Report",
      "Downloadable PDF Audit Dossier",
    ],
  },
  {
    id: "PRO_PACK",
    name: "Investor Pro Pack",
    amountInr: 1499,
    amountPaise: 149900,
    credits: 12,
    popular: true,
    description: "Built for active investors, brokers, and legal consultants.",
    features: [
      "12 Full AI Due Diligence Analyses",
      "Priority Groq AI Processing",
      "Full Extraction Version History",
      "Unlimited PDF Report Exports",
    ],
  },
  {
    id: "ENTERPRISE_PACK",
    name: "Business Volume Pack",
    amountInr: 3999,
    amountPaise: 399900,
    credits: 40,
    description: "For real estate agencies and due diligence teams.",
    features: [
      "40 Full AI Due Diligence Analyses",
      "Admin Console & Audit Logs",
      "Multi-Property Portfolio Review",
      "Dedicated Backup & Support",
    ],
  },
];

const findPlanById = (planId) =>
  PAYMENT_PLANS.find((plan) => plan.id === planId) || null;

/**
 * @desc    Get available Razorpay payment plans & gateway status
 * @route   GET /api/payments/plans
 * @access  Public
 */
export const getPlans = asyncHandler(async (req, res) => {
  const { configured } = getRazorpayConfig();
  return sendSuccess(res, 200, "Payment plans retrieved successfully", {
    gateway: "Razorpay",
    configured,
    currency: "INR",
    plans: PAYMENT_PLANS,
  });
});

/**
 * @desc    Create a Razorpay order for the selected plan
 * @route   POST /api/payments/create-order
 * @access  Private
 */
export const createOrder = asyncHandler(async (req, res) => {
  const { planId } = req.body;
  const plan = findPlanById(planId);

  if (!plan) {
    return sendError(res, 400, "Invalid planId selected", [
      { field: "planId", message: "Choose a valid plan" },
    ]);
  }

  const razorpay = getRazorpayClient();
  const { keyId } = getRazorpayConfig();
  const receipt = `pg_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;

  const order = await razorpay.orders.create({
    amount: plan.amountPaise,
    currency: "INR",
    receipt,
    notes: {
      userId: req.user._id.toString(),
      planId: plan.id,
      email: req.user.email,
    },
  });

  const payment = await Payment.create({
    userId: req.user._id,
    planId: plan.id,
    planName: plan.name,
    amount: plan.amountPaise,
    currency: "INR",
    creditsAdded: plan.credits,
    receipt,
    razorpayOrderId: order.id,
    status: "CREATED",
  });

  return sendSuccess(res, 201, "Razorpay order created successfully", {
    keyId,
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    receipt,
    paymentId: payment._id,
    plan,
    user: {
      name: req.user.name,
      email: req.user.email,
      contact: req.user.phone || "",
    },
  });
});

/**
 * @desc    Verify Razorpay payment signature (HMAC SHA-256) and credit user
 * @route   POST /api/payments/verify
 * @access  Private
 */
export const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const { configured, keySecret } = getRazorpayConfig();
  if (!configured) {
    return sendError(
      res,
      503,
      "Razorpay is not configured on the server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET."
    );
  }

  const payment = await Payment.findOne({
    razorpayOrderId: razorpay_order_id,
    userId: req.user._id,
  });

  if (!payment) {
    return sendError(res, 404, "Payment order not found for this account");
  }

  if (payment.status === "PAID") {
    return sendSuccess(res, 200, "Payment already verified", {
      payment,
    });
  }

  const expectedSignature = crypto
    .createHmac("sha256", keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expectedSignature, "utf8");
  const actualBuf = Buffer.from(String(razorpay_signature || ""), "utf8");
  const isValid =
    expectedBuf.length === actualBuf.length &&
    crypto.timingSafeEqual(expectedBuf, actualBuf);

  if (!isValid) {
    payment.status = "FAILED";
    payment.errorDescription = "Invalid Razorpay signature verification";
    await payment.save();

    return sendError(
      res,
      400,
      "Payment verification failed: invalid signature"
    );
  }

  payment.razorpayPaymentId = razorpay_payment_id;
  payment.razorpaySignature = razorpay_signature;
  payment.status = "PAID";
  payment.verifiedAt = new Date();
  payment.errorDescription = null;
  await payment.save();

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $inc: { analysisCredits: payment.creditsAdded } },
    { new: true }
  );

  await logAdminAction({
    adminId: req.user._id,
    actionType: "PAYMENT_VERIFIED",
    targetType: "PAYMENT",
    targetId: payment._id,
    outcome: "SUCCESS",
    reason: `Razorpay payment verified for ${payment.planName}`,
    metadata: {
      razorpayOrderId: razorpay_order_id,
      amountPaise: payment.amount,
      creditsAdded: payment.creditsAdded,
    },
    req,
  });

  return sendSuccess(res, 200, "Payment verified successfully", {
    payment: {
      _id: payment._id,
      planId: payment.planId,
      planName: payment.planName,
      amount: payment.amount,
      currency: payment.currency,
      creditsAdded: payment.creditsAdded,
      razorpayOrderId: payment.razorpayOrderId,
      razorpayPaymentId: payment.razorpayPaymentId,
      status: payment.status,
      verifiedAt: payment.verifiedAt,
    },
    analysisCredits: user?.analysisCredits ?? 0,
  });
});

/**
 * @desc    Get current user's payment history and remaining credits
 * @route   GET /api/payments/history
 * @access  Private
 */
export const getPaymentHistory = asyncHandler(async (req, res) => {
  const payments = await Payment.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  const user = await User.findById(req.user._id).select("analysisCredits");

  return sendSuccess(res, 200, "Payment history retrieved successfully", {
    analysisCredits: user?.analysisCredits ?? 0,
    payments,
  });
});

/**
 * @desc    Razorpay webhook handler (verified via RAZORPAY_WEBHOOK_SECRET)
 * @route   POST /api/payments/webhook
 * @access  Public (HMAC signed)
 */
export const handleWebhook = asyncHandler(async (req, res) => {
  const { webhookSecret } = getRazorpayConfig();
  if (!webhookSecret) {
    return sendError(res, 503, "RAZORPAY_WEBHOOK_SECRET is not configured");
  }

  const signature = req.headers["x-razorpay-signature"];
  const rawBody = req.rawBody || JSON.stringify(req.body);

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(String(signature || ""), "utf8");

  if (
    expectedBuf.length !== actualBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, actualBuf)
  ) {
    return sendError(res, 400, "Invalid webhook signature");
  }

  const event = req.body?.event;
  const paymentEntity = req.body?.payload?.payment?.entity;

  if (paymentEntity?.order_id) {
    const payment = await Payment.findOne({
      razorpayOrderId: paymentEntity.order_id,
    });

    if (payment) {
      if (event === "payment.captured" && payment.status !== "PAID") {
        payment.status = "PAID";
        payment.razorpayPaymentId = paymentEntity.id;
        payment.verifiedAt = new Date();
        await payment.save();
        await User.findByIdAndUpdate(payment.userId, {
          $inc: { analysisCredits: payment.creditsAdded },
        });
      } else if (event === "payment.failed" && payment.status === "CREATED") {
        payment.status = "FAILED";
        payment.errorDescription =
          paymentEntity.error_description || "Payment failed";
        await payment.save();
      }
    }
  }

  return res.status(200).json({ received: true });
});

/**
 * @desc    Admin: List all payments
 * @route   GET /api/admin/payments
 * @access  Private (ADMIN, SUPER_ADMIN)
 */
export const getAdminPayments = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const status = req.query.status;

  const filter = {};
  if (status && ["CREATED", "PAID", "FAILED", "REFUNDED"].includes(status)) {
    filter.status = status;
  }

  const [payments, total, revenueAgg] = await Promise.all([
    Payment.find(filter)
      .populate("userId", "name email accountType")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Payment.countDocuments(filter),
    Payment.aggregate([
      { $match: { status: "PAID" } },
      { $group: { _id: null, totalPaise: { $sum: "$amount" }, count: { $sum: 1 } } },
    ]),
  ]);

  return sendSuccess(res, 200, "Admin payments retrieved successfully", {
    payments,
    revenueSummary: {
      totalPaidInr: ((revenueAgg[0]?.totalPaise || 0) / 100),
      totalPaidOrders: revenueAgg[0]?.count || 0,
    },
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});
