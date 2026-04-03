import { body } from "express-validator";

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
    .isIn(["INCOME", "EXPENSE"])
    .withMessage("Type must be INCOME or EXPENSE"),

  body("category")
    .trim()
    .notEmpty()
    .withMessage("Category is required"),

  body("date")
    .notEmpty()
    .withMessage("Date is required")
    .isISO8601()
    .withMessage("Date must be a valid ISO 8601 date (e.g. 2024-01-15)"),

  body("description").optional().trim(),
];

// Validation rules for PUT /records/:id — all fields optional but validated if provided.
export const updateRecordValidator = () => [
  body("amount")
    .optional()
    .isDecimal({ decimal_digits: "0,2" })
    .withMessage("Amount must be a valid number with up to 2 decimal places"),

  body("type")
    .optional()
    .isIn(["INCOME", "EXPENSE"])
    .withMessage("Type must be INCOME or EXPENSE"),

  body("category").optional().trim(),

  body("date")
    .optional()
    .isISO8601()
    .withMessage("Date must be a valid ISO 8601 date (e.g. 2024-01-15)"),

  body("description").optional().trim(),
];
