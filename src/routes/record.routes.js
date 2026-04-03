import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { restrictTo } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validator.middleware.js";
import { createRecordValidator, updateRecordValidator } from "../validators/record.validator.js";
import { recordController } from "../controllers/record.controller.js";

const router = Router();

router.use(verifyJWT);

router.post("/", restrictTo("ADMIN", "ANALYST"), createRecordValidator(), validate, recordController.createRecord);
router.get("/", recordController.getRecords);
router.patch("/:id", restrictTo("ADMIN", "ANALYST"), updateRecordValidator(), validate, recordController.updateRecord);
router.delete("/:id", restrictTo("ADMIN"), recordController.deleteRecord);

export default router;
