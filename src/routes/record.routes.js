import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { restrictTo } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validator.middleware.js";
import {
  createRecordValidator,
  updateRecordValidator,
  paginationValidator,
} from "../validators/record.validator.js";
import { recordController } from "../controllers/record.controller.js";

const router = Router();

router.use(verifyJWT);

router.post(
  "/",
  restrictTo("ADMIN"),
  createRecordValidator(),
  validate,
  recordController.createRecord,
);
router.get("/", paginationValidator(), validate, recordController.getRecords);
router.patch(
  "/:id",
  restrictTo("ADMIN"),
  updateRecordValidator(),
  validate,
  recordController.updateRecord,
);
router.delete("/:id", restrictTo("ADMIN"), recordController.deleteRecord);

export default router;
