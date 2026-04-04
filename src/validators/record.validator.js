import { body, query } from "express-validator";
import { MAX_LIMIT } from "../constants/pagination.js";
import { RECORD_TYPES } from "../constants/recordTypes.js";

// Validation rules for POST /records.
export const createRecordValidator = () => [
  body("amount")
    .notEmpty()
    .withMessage("Amount is required")
    .isDecimal({ decimal_digits: "0,2" })
    .withMessage("Amount must be a valid number with up to 2 decimal places"),

  body("type")
    .notEmpty()
    .withMessage("Type is required")
    .isIn(Object.values(RECORD_TYPES))
    .withMessage("Type must be INCOME or EXPENSE"),

  body("category").trim().notEmpty().withMessage("Category is required"),

  body("date")
    .notEmpty()
    .withMessage("Date is required")
    .isISO8601()
    .withMessage("Date must be a valid ISO 8601 date (e.g. 2024-01-15)"),

  body("description").optional().trim(),
];

// Validation rules for GET /records — validates optional pagination and search query params.
export const paginationValidator = () => [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be an integer greater than or equal to 1")
    .toInt(),

  query("limit")
    .optional()
    .isInt({ min: 1, max: MAX_LIMIT })
    .withMessage(`Limit must be an integer between 1 and ${MAX_LIMIT}`)
    .toInt(),

  query("q")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Search query must not exceed 100 characters"),
];

// Validation rules for PUT /records/:id — all fields optional but validated if provided.
export const updateRecordValidator = () => [
  body("amount")
    .optional()
    .isDecimal({ decimal_digits: "0,2" })
    .withMessage("Amount must be a valid number with up to 2 decimal places"),

  body("type")
    .optional()
    .isIn(Object.values(RECORD_TYPES))
    .withMessage("Type must be INCOME or EXPENSE"),

  body("category").optional().trim(),

  body("date")
    .optional()
    .isISO8601()
    .withMessage("Date must be a valid ISO 8601 date (e.g. 2024-01-15)"),

  body("description").optional().trim(),
];
