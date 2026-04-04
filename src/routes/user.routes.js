import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { restrictTo } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validator.middleware.js";
import {
  updateRoleValidator,
  updateStatusValidator,
} from "../validators/user.validator.js";
import { userController } from "../controllers/user.controller.js";
import { ROLES } from "../constants/roles.js";

const router = Router();

router.use(verifyJWT);

router.get("/me", userController.getCurrentUser);
router.get("/", restrictTo(ROLES.ADMIN), userController.getAllUsers);
router.patch(
  "/:id/role",
  restrictTo(ROLES.ADMIN),
  updateRoleValidator(),
  validate,
  userController.updateUserRole,
);
router.patch(
  "/:id/status",
  restrictTo(ROLES.ADMIN),
  updateStatusValidator(),
  validate,
  userController.updateUserStatus,
);

export default router;
