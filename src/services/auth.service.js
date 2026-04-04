import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../db/prisma.js";
import { ApiError } from "../utils/api-error.js";
import { generateAccessToken, generateRefreshToken } from "../utils/token.js";
import { BCRYPT_SALT_ROUNDS } from "../constants/auth.js";
import { USER_STATUS } from "../constants/statuses.js";

// Registers a new user. Checks for duplicate email/username, hashes the password,
// creates the user record, and returns the user without the password field.
const registerUser = async ({ email, username, password, fullName }) => {
  // 1. Check if email or username is already taken
  const existingUser = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
  });

  if (existingUser) {
    throw new ApiError(409, "User with this email or username already exists");
  }

  // 2. Hash the password before storing
  const hashedPassword = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  // 3. Create the user — role defaults to VIEWER, status defaults to ACTIVE via schema
  const user = await prisma.user.create({
    data: {
      email,
      username,
      password: hashedPassword,
      fullName: fullName || null,
    },
    select: {
      id: true,
      email: true,
      username: true,
      fullName: true,
      role: true,
      status: true,
      createdAt: true,
    },
  });

  return user;
};

// Logs in a user. Verifies email and password, generates tokens,
// stores the refresh token in DB, and returns tokens + safe user object.
const loginUser = async ({ email, password }) => {
  // 1. Find user by email — include password for comparison
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    throw new ApiError(401, "Invalid credentials");
  }

  // 2. Block inactive users
  if (user.status === USER_STATUS.INACTIVE) {
    throw new ApiError(401, "Account is deactivated");
  }

  // 3. Compare provided password with stored hash
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid credentials");
  }

  // 4. Generate tokens
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  // 5. Store refresh token in DB
  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken },
  });

  // 6. Return tokens and user without sensitive fields
  const { password: _pw, refreshToken: storedRefreshToken, ...safeUser } = user;

  return { accessToken, refreshToken, user: safeUser };
};

// Verifies the refresh token, rotates it, and returns a new access token + refresh token.
const refreshAccessToken = async ({ refreshToken }) => {
  // 1. Check token exists
  if (!refreshToken) {
    throw new ApiError(401, "Unauthorized — no refresh token provided");
  }

  // 2. Verify token signature and expiry
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
  } catch {
    throw new ApiError(401, "Unauthorized — invalid or expired refresh token");
  }

  // 3. Find user in DB — include refreshToken for comparison, exclude password
  const user = await prisma.user.findUnique({
    where: { id: decoded.id },
    select: { id: true, email: true, username: true, fullName: true, role: true, status: true, refreshToken: true, createdAt: true },
  });

  if (!user) {
    throw new ApiError(401, "Unauthorized — user no longer exists");
  }

  // 4. Compare incoming token with stored token — detects reuse after rotation
  if (user.refreshToken !== refreshToken) {
    throw new ApiError(401, "Unauthorized — refresh token mismatch");
  }

  // 5. Generate new tokens (rotation)
  const newAccessToken = generateAccessToken(user);
  const newRefreshToken = generateRefreshToken(user);

  // 6. Update DB with new refresh token
  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken: newRefreshToken },
  });

  const { refreshToken: storedToken, ...safeUser } = user;

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    user: safeUser,
  };
};

// Logs out a user by clearing the refresh token from DB.
const logoutUser = async ({ userId }) => {
  await prisma.user.update({
    where: { id: userId },
    data: { refreshToken: null },
  });
};

export const authService = { registerUser, loginUser, refreshAccessToken, logoutUser };
