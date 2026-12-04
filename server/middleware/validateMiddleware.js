import { validationResult } from "express-validator";
import { sendError } from "../utils/apiResponse.js";

/**
 * Middleware that checks express-validator results and returns a structured 400 error.
 */
const validate = (req, res, next) => {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    const formattedErrors = result.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));

    return sendError(res, 400, "Validation failed", formattedErrors);
  }

  return next();
};

export default validate;
