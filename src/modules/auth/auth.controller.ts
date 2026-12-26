import { Request, Response } from "express";
import { sendSuccess } from "../../utils/response";
import { parse } from "../../utils/validation";
import * as service from "./auth.service";
import { loginSchema, signupSchema } from "./auth.validation";

export async function signup(req: Request, res: Response): Promise<void> {
  const user = await service.signup(parse(signupSchema, req.body));
  sendSuccess(res, 201, "User registered successfully", user);
}

export async function login(req: Request, res: Response): Promise<void> {
  const result = await service.login(parse(loginSchema, req.body));
  sendSuccess(res, 200, "Login successful", result);
}
