import { Request, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";
import type { AuthUser, Role } from "../types/express";

export const authenticate: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization?.trim();
  if (!header) throw new AppError(401, "Authentication token is required");

  const token = header.replace(/^Bearer\s+/i, "");
  try {
    const payload = jwt.verify(token, env.jwtSecret, { algorithms: ["HS256"] });
    if (
      typeof payload === "string" ||
      typeof payload.id !== "number" ||
      (payload.role !== "attendee" && payload.role !== "organizer")
    ) {
      throw new Error("Invalid payload");
    }
    req.user = { id: payload.id, role: payload.role };
  } catch {
    throw new AppError(401, "Invalid or expired token");
  }
  next();
};

export const authorize =
  (...roles: Role[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError(403, "You do not have permission to perform this action");
    }
    next();
  };

export function currentUser(req: Request): AuthUser {
  if (!req.user) throw new AppError(401, "Authentication token is required");
  return req.user;
}
