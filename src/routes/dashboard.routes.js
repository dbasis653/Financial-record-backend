import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { dashboardController } from "../controllers/dashboard.controller.js";

const router = Router();

router.use(verifyJWT);

router.get("/summary", dashboardController.getSummary);
router.get("/categories", dashboardController.getCategoryTotals);
router.get("/recent", dashboardController.getRecentActivity);
router.get("/trends", dashboardController.getMonthlyTrends);

export default router;
