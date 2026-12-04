import multer from "multer";
import { ALLOWED_MIME_TYPES } from "../utils/constants.js";
import { sendError } from "../utils/apiResponse.js";

// Store uploaded files strictly in memory so nothing is written to local disk/uploads folder
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    const err = new Error(
      "Unsupported file type. Only PDF, JPG, JPEG, and PNG files are allowed."
    );
    err.statusCode = 400;
    return cb(err, false);
  }
  return cb(null, true);
};

const getMaxFileSizeBytes = () => {
  const maxMb = Number(process.env.MAX_FILE_SIZE_MB) || 10;
  return maxMb * 1024 * 1024;
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: getMaxFileSizeBytes(),
    files: 10,
  },
});

/**
 * Accept either a single "file" field or up to 10 "files" fields.
 */
export const uploadDocumentFiles = upload.fields([
  { name: "file", maxCount: 1 },
  { name: "files", maxCount: 10 },
]);

/**
 * Inspect actual file header bytes (magic numbers) in memory to reject spoofed extensions/MIME types.
 */
const hasValidMagicBytes = (buffer, mimeType) => {
  if (!Buffer.isBuffer(buffer)) return false;

  if (mimeType === "application/pdf") {
    return buffer.length >= 5 && buffer.subarray(0, 5).toString("ascii") === "%PDF-";
  }

  if (mimeType === "image/jpeg") {
    return (
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    );
  }

  if (mimeType === "image/png") {
    const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    return (
      buffer.length >= 8 &&
      pngSig.every((byteVal, idx) => buffer[idx] === byteVal)
    );
  }

  return false;
};

export const validateUploadedFileSignatures = (req, res, next) => {
  const files = [
    ...(req.files?.file || []),
    ...(req.files?.files || []),
    ...(req.file ? [req.file] : []),
  ];

  if (files.length === 0) {
    return sendError(
      res,
      400,
      "Please upload at least one PDF, JPG, JPEG, or PNG document"
    );
  }

  for (const file of files) {
    if (!hasValidMagicBytes(file.buffer, file.mimetype)) {
      return sendError(
        res,
        400,
        `File '${file.originalname}' failed content signature verification and was rejected.`
      );
    }
  }

  req.uploadedFiles = files;
  return next();
};
