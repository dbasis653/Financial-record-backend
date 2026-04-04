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
import { ROLES } from "../constants/roles.js";

const router = Router();

router.use(verifyJWT);

router.post(
  "/",
  restrictTo(ROLES.ADMIN),
  createRecordValidator(),
  validate,
  recordController.createRecord,
);
router.get("/", paginationValidator(), validate, recordController.getRecords);
router.patch(
  "/:id",
  restrictTo(ROLES.ADMIN),
  updateRecordValidator(),
  validate,
  recordController.updateRecord,
);
router.delete("/:id", restrictTo(ROLES.ADMIN), recordController.deleteRecord);

export default router;
