import { ErrorRequestHandler, RequestHandler } from "express";
import { AppError } from "../utils/AppError";

export const notFound: RequestHandler = () => {
  throw new AppError(404, "Route not found");
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);

  if (error instanceof AppError) {
    res.status(error.statusCode).json({ success: false, message: error.message, errors: error.errors });
    return;
  }

  // Errors raised by express.json(), such as malformed JSON
  if (typeof error?.type === "string" && error.status >= 400 && error.status < 500) {
    res.status(400).json({ success: false, message: "Invalid request body" });
    return;
  }

  console.error(error);
  res.status(500).json({ success: false, message: "Internal server error" });
};
