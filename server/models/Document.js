import mongoose from "mongoose";
import {
  ALLOWED_MIME_TYPES,
  DOCUMENT_TYPES,
  JOB_STATUSES,
  PROCESSING_STATUSES,
  STORAGE_PROVIDERS,
} from "../utils/constants.js";

const documentSchema = new mongoose.Schema(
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

    documentName: {
      type: String,
      required: [true, "Document name is required"],
      trim: true,
    },

    documentType: {
      type: String,
      required: [true, "Document type is required"],
      enum: DOCUMENT_TYPES,
      default: "OTHER",
      trim: true,
    },

    // Controlled private storage URL or path (never exposed publicly)
    fileUrl: {
      type: String,
      required: [true, "File storage reference is required"],
      trim: true,
    },

    storageProvider: {
      type: String,
      required: [true, "Storage provider is required"],
      enum: STORAGE_PROVIDERS,
      default: "Cloudinary",
    },

    storageKey: {
      type: String,
      trim: true,
      default: null, // Cloudinary public_id or local filename
    },

    cloudinaryResourceType: {
      type: String,
      enum: ["image", "raw", null],
      default: null,
    },

    mimeType: {
      type: String,
      required: [true, "MIME type is required"],
      enum: ALLOWED_MIME_TYPES,
    },

    fileSize: {
      type: Number,
      required: [true, "File size is required"],
      min: [1, "File size must be greater than 0"],
    },

    pageCount: {
      type: Number,
      min: [1, "Page count must be at least 1"],
      default: null,
    },

    uploadedAt: {
      type: Date,
      default: Date.now,
    },

    processingStatus: {
      type: String,
      required: [true, "Processing status is required"],
      enum: PROCESSING_STATUSES,
      default: "UPLOADED",
    },

    ocrStatus: {
      type: String,
      required: [true, "OCR status is required"],
      enum: JOB_STATUSES,
      default: "PENDING",
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

documentSchema.index({ userId: 1, createdAt: -1 });
documentSchema.index({ propertyId: 1, isDeleted: 1 });
documentSchema.index({ processingStatus: 1 });
documentSchema.index({ ocrStatus: 1 });

documentSchema.pre(/^find/, function () {
  if (!this.getOptions().includeDeleted) {
    this.where({ isDeleted: false });
  }
});

const Document = mongoose.model("Document", documentSchema);

export default Document;
