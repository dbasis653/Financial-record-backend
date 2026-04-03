import { validationResult } from "express-validator";
import { ApiError } from "../utils/api-error.js";

// Reads the validation results collected by express-validator chains before this middleware.
// If there are errors, throws a 422 with field-level details. Otherwise calls next().
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  const extractedErrors = errors.array().map((err) => ({ [err.path]: err.msg }));
  throw new ApiError(422, "Received data is not valid", extractedErrors);
};
