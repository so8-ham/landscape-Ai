import mongoose from "mongoose";
import {
  FINDING_CATEGORIES,
  FINDING_SEVERITIES,
  FINDING_STATUSES,
  FINDING_TYPES,
} from "../utils/constants.js";

const evidenceSchema = new mongoose.Schema(
  {
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      required: true,
    },
    pageNumber: {
      type: Number,
      min: 1,
      default: 1,
    },
    fieldName: {
      type: String,
      trim: true,
      default: null,
    },
    extractedValue: {
      type: String,
      trim: true,
      default: null,
    },
    textSnippet: {
      type: String,
      trim: true,
      default: null,
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: null,
    },
  },
  { _id: false }
);

const findingSchema = new mongoose.Schema(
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

    analysisId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Analysis",
      required: [true, "Analysis ID is required"],
    },

    findingType: {
      type: String,
      required: [true, "Finding type is required"],
      enum: FINDING_TYPES,
      trim: true,
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      enum: FINDING_CATEGORIES,
      trim: true,
    },

    title: {
      type: String,
      required: [true, "Finding title is required"],
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Finding description is required"],
      trim: true,
    },

    severity: {
      type: String,
      required: [true, "Severity is required"],
      enum: FINDING_SEVERITIES,
    },

    status: {
      type: String,
      required: [true, "Status is required"],
      enum: FINDING_STATUSES,
      default: "OPEN",
    },

    affectedDocumentIds: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Document",
      default: [],
    },

    fieldName: {
      type: String,
      trim: true,
      default: null,
    },

    expectedValue: {
      type: String,
      trim: true,
      default: null,
    },

    detectedValue: {
      type: String,
      trim: true,
      default: null,
    },

    evidence: {
      type: [evidenceSchema],
      default: [],
    },

    confidence: {
      type: Number,
      min: [0, "Confidence cannot be less than 0"],
      max: [1, "Confidence cannot exceed 1"],
      default: null,
    },

    scoreContribution: {
      type: Number,
      min: [0, "Score contribution cannot be negative"],
      default: 0,
    },

    dedupKey: {
      type: String,
      trim: true,
      default: null,
    },

    recommendation: {
      type: String,
      trim: true,
      default: null,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    reviewNote: {
      type: String,
      trim: true,
      maxlength: [500, "Review note cannot exceed 500 characters"],
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

findingSchema.index({ analysisId: 1, severity: 1 });
findingSchema.index({ propertyId: 1 });
findingSchema.index({ userId: 1 });
findingSchema.index({ status: 1 });
findingSchema.index(
  { analysisId: 1, dedupKey: 1 },
  { unique: true, partialFilterExpression: { dedupKey: { $type: "string" } } }
);

findingSchema.pre("save", function () {
  if (this.isModified("status")) {
    if (
      (this.status === "RESOLVED" || this.status === "DISMISSED") &&
      !this.reviewedAt
    ) {
      this.reviewedAt = new Date();
    }
  }
});

const Finding = mongoose.model("Finding", findingSchema);

export default Finding;
