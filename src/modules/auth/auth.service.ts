import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../../config/env";
import { AppError } from "../../utils/AppError";
import * as repository from "./auth.repository";
import type { LoginInput, SignupInput } from "./auth.validation";

const SALT_ROUNDS = 10;

export async function signup(input: SignupInput) {
  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  try {
    return await repository.createUser(input, passwordHash);
  } catch (error) {
    // 23505 = unique_violation
    if ((error as { code?: string }).code === "23505") {
      throw new AppError(409, "Email is already registered");
    }
    throw error;
  }
}

export async function login({ email, password }: LoginInput) {
  const user = await repository.findUserByEmail(email);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwt.sign({ id: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
  });

  return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
}
