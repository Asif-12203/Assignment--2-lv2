import { pool } from "../../config/db";
import type { Role } from "../../types/express";
import type { SignupInput } from "./auth.validation";

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: Role;
  created_at: Date;
  updated_at: Date;
}

export async function createUser(input: SignupInput, passwordHash: string): Promise<PublicUser> {
  const { rows } = await pool.query<PublicUser>(
    `INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [input.name, input.email, passwordHash, input.role],
  );
  return rows[0]!;
}

export async function findUserByEmail(email: string): Promise<(PublicUser & { password: string }) | undefined> {
  const { rows } = await pool.query<PublicUser & { password: string }>(
    "SELECT * FROM users WHERE email = $1",
    [email],
  );
  return rows[0];
}
