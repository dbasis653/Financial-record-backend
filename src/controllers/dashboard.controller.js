import { asyncHandler } from "../utils/async-handler.js";
import { ApiResponse } from "../utils/api-response.js";
import { dashboardService } from "../services/dashboard.service.js";

// Handles GET /dashboard/summary
const getSummary = asyncHandler(async (req, res) => {
  const data = await dashboardService.getSummary({
    userId: req.user.id,
    role: req.user.role,
  });
  res
    .status(200)
    .json(new ApiResponse(200, data, "Summary fetched successfully"));
});

// Handles GET /dashboard/categories
const getCategoryTotals = asyncHandler(async (req, res) => {
  const data = await dashboardService.getCategoryTotals({
    userId: req.user.id,
    role: req.user.role,
  });
  res
    .status(200)
    .json(new ApiResponse(200, data, "Category totals fetched successfully"));
});

// Handles GET /dashboard/recent
const getRecentActivity = asyncHandler(async (req, res) => {
  const data = await dashboardService.getRecentActivity({
    userId: req.user.id,
    role: req.user.role,
  });
  res
    .status(200)
    .json(new ApiResponse(200, data, "Recent activity fetched successfully"));
});

// Handles GET /dashboard/trends
const getMonthlyTrends = asyncHandler(async (req, res) => {
  const data = await dashboardService.getMonthlyTrends({
    userId: req.user.id,
    role: req.user.role,
  });
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        data,
        "Records from the last 6 months fetched successfully",
      ),
    );
});

export const dashboardController = {
  getSummary,
  getCategoryTotals,
  getRecentActivity,
  getMonthlyTrends,
};
