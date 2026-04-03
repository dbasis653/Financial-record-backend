import { ApiError } from "../utils/api-error.js";

// Returns a middleware that restricts access to users whose role is in the allowed roles list.
// Must be used after verifyJWT since it reads from req.user.
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new ApiError(403, "You do not have permission to perform this action");
    }
    next();
  };
};
