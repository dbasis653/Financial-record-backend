import { body } from "express-validator";
import { ROLES } from "../constants/roles.js";
import { USER_STATUS } from "../constants/statuses.js";

// Validation rules for PATCH /users/:id/role.
export const updateRoleValidator = () => [
  body("role")
    .notEmpty()
    .withMessage("Role is required")
    .isIn(Object.values(ROLES))
    .withMessage("Role must be VIEWER, ANALYST, or ADMIN"),
];

// Validation rules for PATCH /users/:id/status.
export const updateStatusValidator = () => [
  body("status")
    .notEmpty()
    .withMessage("Status is required")
    .isIn(Object.values(USER_STATUS))
    .withMessage("Status must be ACTIVE or INACTIVE"),
];
