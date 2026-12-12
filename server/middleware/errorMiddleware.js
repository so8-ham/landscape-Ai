const errorMetrics = {
  total4xxErrors: 0,
  total5xxErrors: 0,
  lastErrorAt: null,
};

export const getSystemErrorMetrics = () => ({ ...errorMetrics });

/**
 * Middleware to handle unmatched routes (404 Not Found).
 */
export const notFound = (req, res, next) => {
  const error = new Error(`Route not found - ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/**
 * Centralized Express error-handling middleware.
 * Formats Mongoose, JWT, Multer, and custom application errors consistently
 * and hides stack traces in production.
 */
export const errorHandler = (err, req, res, next) => {
  let statusCode =
    err.statusCode || (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);
  let message = err.message || "Internal server error";
  let errors = Array.isArray(err.errors) ? err.errors : [];

  // Invalid MongoDB ObjectId (CastError)
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path || "resource"} identifier`;
    errors = [{ field: err.path, message }];
  }

  // Mongoose duplicate key error (e.g., duplicate email or analysisNumber)
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateFields = Object.keys(err.keyValue || {});
    const fieldName = duplicateFields[0] || "field";
    message = `Duplicate value for ${fieldName}`;
    errors = duplicateFields.map((field) => ({
      field,
      message: `${field} already exists`,
    }));
  }

  // Mongoose schema validation error
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    errors = Object.values(err.errors || {}).map((valErr) => ({
      field: valErr.path,
      message: valErr.message,
    }));
  }

  // JWT authentication errors
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token";
    errors = [];
  }

  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Authentication token has expired";
    errors = [];
  }

  // Multer upload errors
  if (err.name === "MulterError") {
    statusCode = 400;
    if (err.code === "LIMIT_FILE_SIZE") {
      const maxMb = process.env.MAX_FILE_SIZE_MB || 10;
      message = `File exceeds maximum allowed size of ${maxMb} MB`;
    } else {
      message = err.message || "File upload error";
    }
    errors = [{ field: err.field || "file", message }];
  }

  // Track error metrics & log server errors without dumping sensitive request bodies or tokens
  if (statusCode >= 500) {
    errorMetrics.total5xxErrors += 1;
    errorMetrics.lastErrorAt = new Date().toISOString();
    console.error(`[${errorMetrics.lastErrorAt}] ${statusCode} ${req.method} ${req.originalUrl} - ${message}`);
  } else if (statusCode >= 400) {
    errorMetrics.total4xxErrors += 1;
    errorMetrics.lastErrorAt = new Date().toISOString();
  }

  const responsePayload = {
    success: false,
    message,
    errors,
  };

  if (process.env.NODE_ENV === "development" && err.stack) {
    responsePayload.stack = err.stack;
  }

  return res.status(statusCode).json(responsePayload);
};
