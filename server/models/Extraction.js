import mongoose from "mongoose";
import { DOCUMENT_TYPES, JOB_STATUSES } from "../utils/constants.js";

const pageTextSchema = new mongoose.Schema(
  {
    pageNumber: { type: Number, required: true, min: 1 },
    text: { type: String, default: "" },
    source: { type: String, enum: ["PDF_TEXT", "OCR"], default: "OCR" },
    confidence: { type: Number, min: 0, max: 1, default: null },
  },
  { _id: false }
);

const pageReferenceSchema = new mongoose.Schema(
  {
    fieldName: { type: String, required: true, trim: true },
    pageNumber: { type: Number, required: true, min: 1 },
    extractedValue: { type: String, default: null },
    textSnippet: { type: String, default: null },
  },
  { _id: false }
);

const extractionSchema = new mongoose.Schema(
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

    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      required: [true, "Document ID is required"],
    },

    rawText: {
      type: String,
      default: null,
    },

    pageTexts: {
      type: [pageTextSchema],
      default: [],
    },

    ocrLanguage: {
      type: String,
      default: "eng",
    },

    documentCategory: {
      type: String,
      enum: [...DOCUMENT_TYPES, null],
      trim: true,
      default: null,
    },

    classificationConfidence: {
      type: Number,
      min: 0,
      max: 1,
      default: null,
    },

    ownerNames: {
      type: [String],
      default: [],
    },

    sellerNames: {
      type: [String],
      default: [],
    },

    buyerNames: {
      type: [String],
      default: [],
    },

    surveyNumber: {
      type: String,
      trim: true,
      default: null,
    },

    plotNumber: {
      type: String,
      trim: true,
      default: null,
    },

    khataNumber: {
      type: String,
      trim: true,
      default: null,
    },

    khasraNumber: {
      type: String,
      trim: true,
      default: null,
    },

    khatianNumber: {
      type: String,
      trim: true,
      default: null,
    },

    propertyArea: {
      type: Number,
      min: [0, "Property area cannot be negative"],
      default: null,
    },

    areaUnit: {
      type: String,
      trim: true,
      default: null,
    },

    registrationNumber: {
      type: String,
      trim: true,
      default: null,
    },

    registrationDate: {
      type: Date,
      default: null,
    },

    documentDate: {
      type: Date,
      default: null,
    },

    issuingAuthority: {
      type: String,
      trim: true,
      default: null,
    },

    extractedFields: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    fieldConfidence: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    pageReferences: {
      type: [pageReferenceSchema],
      default: [],
    },

    aiModel: {
      type: String,
      trim: true,
      default: null,
    },

    extractionVersion: {
      type: Number,
      required: [true, "Extraction version is required"],
      default: 1,
      min: [1, "Version must be at least 1"],
    },

    status: {
      type: String,
      required: [true, "Status is required"],
      enum: JOB_STATUSES,
      default: "PENDING",
    },

    errorMessage: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

extractionSchema.index({ userId: 1 });
extractionSchema.index({ propertyId: 1 });
extractionSchema.index({ status: 1 });
// Enforce immutability of prior extraction versions
extractionSchema.index(
  { documentId: 1, extractionVersion: 1 },
  { unique: true }
);

const Extraction = mongoose.model("Extraction", extractionSchema);

export default Extraction;
