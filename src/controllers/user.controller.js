import { asyncHandler } from "../utils/async-handler.js";
import { ApiResponse } from "../utils/api-response.js";
import { userService } from "../services/user.service.js";

// Handles GET /users/me
const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await userService.getCurrentUser({ userId: req.user.id });
  res.status(200).json(new ApiResponse(200, user, "User fetched successfully"));
});

// Handles GET /users
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await userService.getAllUsers();
  res.status(200).json(new ApiResponse(200, users, "Users fetched successfully"));
});

// Handles PATCH /users/:id/role
const updateUserRole = asyncHandler(async (req, res) => {
  const user = await userService.updateUserRole({
    userId: req.params.id,
    role: req.body.role,
  });
  res.status(200).json(new ApiResponse(200, user, "User role updated successfully"));
});

// Handles PATCH /users/:id/status
const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await userService.updateUserStatus({
    userId: req.params.id,
    status: req.body.status,
  });
  res.status(200).json(new ApiResponse(200, user, "User status updated successfully"));
});

export const userController = { getCurrentUser, getAllUsers, updateUserRole, updateUserStatus };
