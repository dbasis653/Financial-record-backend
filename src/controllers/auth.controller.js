import { asyncHandler } from "../utils/async-handler.js";
import { ApiResponse } from "../utils/api-response.js";
import { authService } from "../services/auth.service.js";
import { REFRESH_TOKEN_COOKIE_MAX_AGE } from "../constants/auth.js";

// Handles POST /register — extracts body, calls service, returns created user.
const register = asyncHandler(async (req, res) => {
  const { email, username, password, fullName } = req.body;

  const user = await authService.registerUser({ email, username, password, fullName });

  res.status(201).json(new ApiResponse(201, user, "User registered successfully"));
});

// Handles POST /login — calls service, sets refresh token cookie, returns access token + user.
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const { accessToken, refreshToken, user } = await authService.loginUser({ email, password });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: REFRESH_TOKEN_COOKIE_MAX_AGE,
  });

  res.status(200).json(new ApiResponse(200, { accessToken, user }, "Login successful"));
});

// Handles POST /refresh-token — reads refresh token from cookie, rotates tokens, returns new access token.
const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;

  const { accessToken, refreshToken: newRefreshToken, user } = await authService.refreshAccessToken({ refreshToken: token });

  res.cookie("refreshToken", newRefreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: REFRESH_TOKEN_COOKIE_MAX_AGE,
  });

  res.status(200).json(new ApiResponse(200, { accessToken, user }, "Token refreshed successfully"));
});

// Handles POST /logout — clears refresh token from DB and removes cookie.
const logout = asyncHandler(async (req, res) => {
  await authService.logoutUser({ userId: req.user.id });

  res.clearCookie("refreshToken");

  res.status(200).json(new ApiResponse(200, null, "Logged out successfully"));
});

export const authController = { register, login, refreshToken, logout };
