import { body } from "express-validator";
import { MIN_USERNAME_LENGTH, MIN_PASSWORD_LENGTH } from "../constants/validation.js";

// Validation rules for POST /register.
// Returns an array of express-validator chains that run before the controller.
export const registerValidator = () => [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Email is invalid"),

  body("username")
    .trim()
    .notEmpty()
    .withMessage("Username is required")
    .isLowercase()
    .withMessage("Username must be lowercase")
    .isLength({ min: MIN_USERNAME_LENGTH })
    .withMessage(`Username must be at least ${MIN_USERNAME_LENGTH} characters`),

  body("password")
    .trim()
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: MIN_PASSWORD_LENGTH })
    .withMessage(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`),

  body("fullName").optional().trim(),
];

// Validation rules for POST /login.
export const loginValidator = () => [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Email is invalid"),

  body("password").trim().notEmpty().withMessage("Password is required"),
];
