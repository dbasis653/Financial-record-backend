import { body } from "express-validator";

// Validation rules for PATCH /users/:id/role.
export const updateRoleValidator = () => [
  body("role")
    .notEmpty()
    .withMessage("Role is required")
    .isIn(["VIEWER", "ANALYST", "ADMIN"])
    .withMessage("Role must be VIEWER, ANALYST, or ADMIN"),
];

// Validation rules for PATCH /users/:id/status.
export const updateStatusValidator = () => [
  body("status")
    .notEmpty()
    .withMessage("Status is required")
    .isIn(["ACTIVE", "INACTIVE"])
    .withMessage("Status must be ACTIVE or INACTIVE"),
];
