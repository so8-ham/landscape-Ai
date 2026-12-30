import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    planId: {
      type: String,
      required: true,
      enum: ["BASIC_PACK", "PRO_PACK", "ENTERPRISE_PACK"],
    },
    planName: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number, // in smallest currency unit (paise for INR)
      required: true,
      min: 100,
    },
    currency: {
      type: String,
      default: "INR",
      uppercase: true,
    },
    creditsAdded: {
      type: Number,
      default: 0,
      min: 0,
    },
    receipt: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    razorpayOrderId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    razorpayPaymentId: {
      type: String,
      default: null,
      trim: true,
    },
    razorpaySignature: {
      type: String,
      default: null,
      select: false,
    },
    status: {
      type: String,
      enum: ["CREATED", "PAID", "FAILED", "REFUNDED"],
      default: "CREATED",
      index: true,
    },
    errorDescription: {
      type: String,
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

paymentSchema.index({ userId: 1, createdAt: -1 });

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
