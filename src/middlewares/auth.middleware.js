import jwt from "jsonwebtoken";
import prisma from "../db/prisma.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";
import { USER_STATUS } from "../constants/statuses.js";

// Verifies the JWT from the Authorization header or cookies and attaches the decoded user to req.user.
// Throws 401 if the token is missing, invalid, expired, or the user no longer exists/is inactive.
export const verifyJWT = asyncHandler(async (req, res, next) => {
  // 1. Extract token from Authorization header or cookie
  const token =
    req.cookies?.accessToken ||
    req.headers["authorization"]?.replace("Bearer ", "");

  if (!token) {
    throw new ApiError(401, "Unauthorized — no token provided");
  }

  // 2. Verify token signature and expiry
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
  } catch {
    throw new ApiError(401, "Unauthorized — invalid or expired token");
  }

  // 3. Fetch user from DB to confirm they still exist
  const user = await prisma.user.findUnique({
    where: { id: decoded.id },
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

  if (!user) {
    throw new ApiError(401, "Unauthorized — user no longer exists");
  }

  // 4. Block inactive users
  if (user.status === USER_STATUS.INACTIVE) {
    throw new ApiError(401, "Account is deactivated");
  }

  // 5. Attach user to request for downstream use
  req.user = user;
  next();
});
