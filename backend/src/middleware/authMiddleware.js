import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { ApiError } from "../utils/errors.js";

export const requireAuth = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return next(new ApiError(401, "UNAUTHORIZED", "Missing bearer token"));
  }

  const token = header.slice("Bearer ".length);

  try {
    req.auth = jwt.verify(token, env.jwt.secret);
    return next();
  } catch {
    return next(new ApiError(401, "UNAUTHORIZED", "Invalid or expired token"));
  }
};
