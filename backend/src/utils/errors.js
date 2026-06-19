export class ApiError extends Error {
  constructor(statusCode, code, message, details = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export const validationError = (details) =>
  new ApiError(400, "VALIDATION_ERROR", "Invalid request body", details);
