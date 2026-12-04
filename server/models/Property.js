import mongoose from "mongoose";
import {
  AREA_UNITS,
  OWNERSHIP_TYPES,
  PROPERTY_STATUSES,
  PROPERTY_TYPES,
} from "../utils/constants.js";

const propertySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },

    propertyName: {
      type: String,
      required: [true, "Property name is required"],
      trim: true,
      maxlength: [150, "Property name cannot exceed 150 characters"],
    },

    propertyType: {
      type: String,
      required: [true, "Property type is required"],
      enum: PROPERTY_TYPES,
      trim: true,
    },

    ownershipType: {
      type: String,
      enum: [...OWNERSHIP_TYPES, null],
      trim: true,
      default: null,
    },

    state: {
      type: String,
      required: [true, "State is required"],
      trim: true,
    },

    district: {
      type: String,
      required: [true, "District is required"],
      trim: true,
    },

    city: {
      type: String,
      trim: true,
      default: "",
    },

    locality: {
      type: String,
      trim: true,
      default: "",
    },

    fullAddress: {
      type: String,
      required: [true, "Full address is required"],
      trim: true,
    },

    pincode: {
      type: String,
      trim: true,
      match: [/^\d{6}$/, "Pincode must be a 6-digit number"],
      default: null,
    },

    // State-varying Indian property identifiers (all optional)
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

    area: {
      type: Number,
      min: [0, "Area cannot be negative"],
      default: null,
    },

    areaUnit: {
      type: String,
      enum: [...AREA_UNITS, null],
      default: null,
    },

    currentOwnerName: {
      type: String,
      trim: true,
      default: "",
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      required: [true, "Status is required"],
      enum: PROPERTY_STATUSES,
      default: "DRAFT",
    },

    latestAnalysisId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Analysis",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

propertySchema.index({ userId: 1, createdAt: -1 });
propertySchema.index({ userId: 1, status: 1 });
propertySchema.index({ state: 1, district: 1, propertyType: 1 });

const Property = mongoose.model("Property", propertySchema);

export default Property;
