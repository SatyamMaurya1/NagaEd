import { ApiError } from "../utils/errors.js";

export const notFoundHandler = (req, res, next) => {
  next(new ApiError(404, "NOT_FOUND", "Route not found"));
};

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const statusCode = err.statusCode || 500;
  const response = {
    error: {
      code: err.code || "INTERNAL_ERROR",
      message: statusCode === 500 ? "Internal server error" : err.message
    }
  };

  if (err.details) {
    response.error.details = err.details;
  }

  if (statusCode === 500) {
    console.error(err);
  }

  return res.status(statusCode).json(response);
};
