import mongoose from "mongoose";
import {
  ADMIN_ACTION_TYPES,
  ADMIN_TARGET_TYPES,
} from "../utils/constants.js";

const adminActivityLogSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Admin ID is required"],
    },

    actionType: {
      type: String,
      required: [true, "Action type is required"],
      enum: ADMIN_ACTION_TYPES,
    },

    targetType: {
      type: String,
      required: [true, "Target type is required"],
      enum: ADMIN_TARGET_TYPES,
    },

    targetId: {
      type: String,
      trim: true,
      default: null,
    },

    outcome: {
      type: String,
      enum: ["SUCCESS", "FAILED"],
      default: "SUCCESS",
    },

    reason: {
      type: String,
      trim: true,
      maxlength: [500, "Reason cannot exceed 500 characters"],
      default: null,
    },

    // Safe non-sensitive metadata only (never store passwords, tokens, or document contents)
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    ipAddress: {
      type: String,
      trim: true,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

adminActivityLogSchema.index({ createdAt: -1 });
adminActivityLogSchema.index({ adminId: 1, createdAt: -1 });
adminActivityLogSchema.index({ actionType: 1, createdAt: -1 });
adminActivityLogSchema.index({ targetType: 1, outcome: 1 });

const AdminActivityLog = mongoose.model(
  "AdminActivityLog",
  adminActivityLogSchema
);

export default AdminActivityLog;
