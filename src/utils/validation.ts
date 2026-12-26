import { z } from "zod";
import { AppError } from "./AppError";

export const MAX_INT = 2147483647;

export function parse<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const result = schema.safeParse(input ?? {});
  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join(".") || "body",
      message: issue.message,
    }));
    throw new AppError(400, "Validation Error", errors);
  }
  return result.data;
}

const idSchema = z.object({
  id: z
    .string()
    .regex(/^[1-9]\d*$/, "Must be a positive integer")
    .transform(Number)
    .pipe(z.number().max(MAX_INT, "Id is too large")),
});

export const parseId = (params: unknown): number => parse(idSchema, params).id;
