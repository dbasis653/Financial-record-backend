import prisma from "../db/prisma.js";
import { ApiError } from "../utils/api-error.js";

const userSelect = {
  id: true,
  username: true,
  email: true,
  fullName: true,
  role: true,
  status: true,
  createdAt: true,
};

// Returns the currently logged-in user.
const getCurrentUser = async ({ userId }) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: userSelect,
  });

  if (!user) throw new ApiError(404, "User not found");

  return user;
};

// Returns all users in the system.
const getAllUsers = async () => {
  return await prisma.user.findMany({ select: userSelect, orderBy: { createdAt: "desc" } });
};

// Updates a user's role. Throws 404 if user not found.
const updateUserRole = async ({ userId, role }) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) throw new ApiError(404, "User not found");

  return await prisma.user.update({
    where: { id: userId },
    data: { role },
    select: userSelect,
  });
};

// Updates a user's status. Throws 404 if user not found.
const updateUserStatus = async ({ userId, status }) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) throw new ApiError(404, "User not found");

  return await prisma.user.update({
    where: { id: userId },
    data: { status },
    select: userSelect,
  });
};

export const userService = { getCurrentUser, getAllUsers, updateUserRole, updateUserStatus };
