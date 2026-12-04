import mongoose from "mongoose";
import { JOB_STATUSES, RISK_LEVELS } from "../utils/constants.js";

const analysisSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },

    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: [true, "Property ID is required"],
    },

    analysisNumber: {
      type: String,
      required: [true, "Analysis number is required"],
      unique: true,
      trim: true,
    },

    documentIds: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Document",
      required: [true, "At least one document ID is required"],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "documentIds must contain at least one document",
      },
    },

    extractionIds: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Extraction",
      default: [],
    },

    analysisStatus: {
      type: String,
      required: [true, "Analysis status is required"],
      enum: JOB_STATUSES,
      default: "PENDING",
    },

    totalDocuments: {
      type: Number,
      required: [true, "Total documents count is required"],
      min: [1, "At least one document must be analysed"],
    },

    totalFindings: {
      type: Number,
      min: 0,
      default: 0,
    },

    criticalRiskCount: {
      type: Number,
      min: 0,
      default: 0,
    },

    highRiskCount: {
      type: Number,
      min: 0,
      default: 0,
    },

    mediumRiskCount: {
      type: Number,
      min: 0,
      default: 0,
    },

    lowRiskCount: {
      type: Number,
      min: 0,
      default: 0,
    },

    riskScore: {
      type: Number,
      min: [0, "Risk score cannot be less than 0"],
      max: [100, "Risk score cannot exceed 100"],
      default: null,
    },

    riskLevel: {
      type: String,
      enum: [...RISK_LEVELS, null],
      default: null,
    },

    comparisonSummary: {
      type: String,
      default: null,
    },

    aiSummary: {
      type: String,
      default: null,
    },

    recommendations: {
      type: [String],
      default: [],
    },

    analysisVersion: {
      type: Number,
      required: [true, "Analysis version is required"],
      default: 1,
      min: [1, "Version must be at least 1"],
    },

    errorMessage: {
      type: String,
      default: null,
    },

    startedAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

analysisSchema.index({ userId: 1, createdAt: -1 });
analysisSchema.index({ propertyId: 1, createdAt: -1 });
analysisSchema.index({ analysisStatus: 1 });
analysisSchema.index({ riskLevel: 1 });

analysisSchema.pre("save", function () {
  if (this.isModified("analysisStatus")) {
    if (this.analysisStatus === "PROCESSING" && !this.startedAt) {
      this.startedAt = new Date();
    }
    if (
      (this.analysisStatus === "COMPLETED" ||
        this.analysisStatus === "FAILED") &&
      !this.completedAt
    ) {
      this.completedAt = new Date();
    }
  }
});

const Analysis = mongoose.model("Analysis", analysisSchema);

export default Analysis;
