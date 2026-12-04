import Property from "../models/Property.js";
import Document from "../models/Document.js";
import Extraction from "../models/Extraction.js";
import Analysis from "../models/Analysis.js";
import Finding from "../models/Finding.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendError, sendSuccess } from "../utils/apiResponse.js";
import { deleteFromCloudinary } from "../config/cloudinary.js";

/**
 * Helper to verify that the logged-in user owns the property (or is ADMIN).
 */
const findOwnedProperty = async (propertyId, user) => {
  const property = await Property.findById(propertyId);
  if (!property) {
    return { error: { status: 404, message: "Property not found" } };
  }

  const isOwner = property.userId.toString() === user._id.toString();
  if (!isOwner && user.role !== "ADMIN") {
    return {
      error: {
        status: 403,
        message: "Access denied. You do not have permission to access this property.",
      },
    };
  }

  return { property };
};

/**
 * @desc    Create a new property
 * @route   POST /api/properties
 * @access  Private
 */
export const createProperty = asyncHandler(async (req, res) => {
  const {
    propertyName,
    propertyType,
    ownershipType,
    state,
    district,
    city,
    locality,
    fullAddress,
    pincode,
    surveyNumber,
    plotNumber,
    khataNumber,
    khasraNumber,
    khatianNumber,
    area,
    areaUnit,
    currentOwnerName,
    description,
  } = req.body;

  const property = await Property.create({
    userId: req.user._id,
    propertyName,
    propertyType,
    ownershipType: ownershipType || null,
    state,
    district,
    city: city || "",
    locality: locality || "",
    fullAddress,
    pincode: pincode || null,
    surveyNumber: surveyNumber || null,
    plotNumber: plotNumber || null,
    khataNumber: khataNumber || null,
    khasraNumber: khasraNumber || null,
    khatianNumber: khatianNumber || null,
    area: area !== undefined && area !== "" ? Number(area) : null,
    areaUnit: areaUnit || null,
    currentOwnerName: currentOwnerName || "",
    description: description || "",
    status: "DRAFT",
  });

  return sendSuccess(res, 201, "Property created successfully", { property });
});

/**
 * @desc    Get all properties belonging to logged-in user (with filters & pagination)
 * @route   GET /api/properties
 * @access  Private
 */
export const getProperties = asyncHandler(async (req, res) => {
  const { state, district, propertyType, status, search } = req.query;
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter = { userId: req.user._id };

  if (state) filter.state = new RegExp(`^${state.trim()}$`, "i");
  if (district) filter.district = new RegExp(`^${district.trim()}$`, "i");
  if (propertyType) filter.propertyType = propertyType;
  if (status) filter.status = status;

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [
      { propertyName: regex },
      { fullAddress: regex },
      { surveyNumber: regex },
      { plotNumber: regex },
      { currentOwnerName: regex },
    ];
  }

  const [properties, total] = await Promise.all([
    Property.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("latestAnalysisId", "analysisNumber riskScore riskLevel analysisStatus completedAt"),
    Property.countDocuments(filter),
  ]);

  return sendSuccess(res, 200, "Properties retrieved successfully", {
    properties,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

/**
 * @desc    Get a single property by ID
 * @route   GET /api/properties/:id
 * @access  Private
 */
export const getPropertyById = asyncHandler(async (req, res) => {
  const { property, error } = await findOwnedProperty(req.params.id, req.user);
  if (error) {
    return sendError(res, error.status, error.message);
  }

  const [documentsCount, analysesCount, latestAnalysis] = await Promise.all([
    Document.countDocuments({ propertyId: property._id }),
    Analysis.countDocuments({ propertyId: property._id }),
    Analysis.findOne({ propertyId: property._id })
      .sort({ createdAt: -1 })
      .select(
        "analysisNumber analysisStatus riskScore riskLevel totalFindings completedAt"
      ),
  ]);

  return sendSuccess(res, 200, "Property retrieved successfully", {
    property,
    summary: {
      documentsCount,
      analysesCount,
      latestAnalysis,
    },
  });
});

/**
 * @desc    Update a property by ID
 * @route   PUT /api/properties/:id
 * @access  Private
 */
export const updateProperty = asyncHandler(async (req, res) => {
  const { property, error } = await findOwnedProperty(req.params.id, req.user);
  if (error) {
    return sendError(res, error.status, error.message);
  }

  const updatableFields = [
    "propertyName",
    "propertyType",
    "ownershipType",
    "state",
    "district",
    "city",
    "locality",
    "fullAddress",
    "pincode",
    "surveyNumber",
    "plotNumber",
    "khataNumber",
    "khasraNumber",
    "khatianNumber",
    "area",
    "areaUnit",
    "currentOwnerName",
    "description",
    "status",
  ];

  for (const field of updatableFields) {
    if (req.body[field] !== undefined) {
      property[field] = req.body[field];
    }
  }

  await property.save();

  return sendSuccess(res, 200, "Property updated successfully", { property });
});

/**
 * @desc    Delete or safely archive a property
 * @route   DELETE /api/properties/:id
 * @access  Private
 */
export const deleteProperty = asyncHandler(async (req, res) => {
  const { property, error } = await findOwnedProperty(req.params.id, req.user);
  if (error) {
    return sendError(res, error.status, error.message);
  }

  const forceDelete = req.query.force === "true";

  const [docs, analysesCount] = await Promise.all([
    Document.find({ propertyId: property._id }),
    Analysis.countDocuments({ propertyId: property._id }),
  ]);

  if ((docs.length > 0 || analysesCount > 0) && !forceDelete) {
    property.status = "ARCHIVED";
    await property.save();

    return sendSuccess(
      res,
      200,
      "Property has linked documents or analyses and was safely archived. Pass ?force=true to permanently delete.",
      {
        archived: true,
        property,
      }
    );
  }

  // Permanent cleanup when force=true or no linked records exist
  for (const doc of docs) {
    if (doc.storageProvider === "Cloudinary" && doc.storageKey) {
      await deleteFromCloudinary(
        doc.storageKey,
        doc.cloudinaryResourceType || "image"
      ).catch(() => {});
    }
  }

  await Promise.all([
    Finding.deleteMany({ propertyId: property._id }),
    Analysis.deleteMany({ propertyId: property._id }),
    Extraction.deleteMany({ propertyId: property._id }),
    Document.updateMany(
      { propertyId: property._id },
      { $set: { isDeleted: true } }
    ),
    Property.deleteOne({ _id: property._id }),
  ]);

  return sendSuccess(res, 200, "Property permanently deleted", {
    archived: false,
    deletedId: property._id,
  });
});
