import { Response } from "express";

export function sendSuccess(res: Response, status: number, message: string, data: unknown): void {
  res.status(status).json({ success: true, message, data });
}
