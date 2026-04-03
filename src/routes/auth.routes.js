import { Router } from "express";
import { registerValidator, loginValidator } from "../validators/auth.validator.js";
import { validate } from "../middlewares/validator.middleware.js";
import { authController } from "../controllers/auth.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/register", registerValidator(), validate, authController.register);
router.post("/login", loginValidator(), validate, authController.login);
router.post("/refresh-token", authController.refreshToken);
router.post("/logout", verifyJWT, authController.logout);

export default router;
