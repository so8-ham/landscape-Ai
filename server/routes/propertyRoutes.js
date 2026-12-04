import express from "express";
import {
  createProperty,
  deleteProperty,
  getProperties,
  getPropertyById,
  updateProperty,
} from "../controllers/propertyController.js";
import { protect } from "../middleware/authMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import {
  createPropertyValidator,
  updatePropertyValidator,
  validateObjectIdParam,
} from "../utils/validators.js";

const router = express.Router();

router.use(protect);

router
  .route("/")
  .post(createPropertyValidator, validate, createProperty)
  .get(getProperties);

router
  .route("/:id")
  .get(validateObjectIdParam("id"), validate, getPropertyById)
  .put(
    validateObjectIdParam("id"),
    updatePropertyValidator,
    validate,
    updateProperty
  )
  .delete(validateObjectIdParam("id"), validate, deleteProperty);

export default router;
