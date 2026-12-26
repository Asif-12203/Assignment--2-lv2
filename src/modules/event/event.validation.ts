import { z } from "zod";
import { MAX_INT } from "../../utils/validation";

const text = (max: number) => z.string().trim().min(1, "Required").max(max);

export const createEventSchema = z.object({
  title: text(200),
  description: text(5000),
  category: text(50),
  date: z.iso.datetime({ offset: true, message: "Must be an ISO 8601 date and time" }),
  location: text(255),
  total_seats: z.number().int().positive("Must be greater than 0").max(MAX_INT),
  price: z
    .number()
    .min(0, "Must be 0 or greater")
    .max(99999999.99)
    .multipleOf(0.01, "At most 2 decimal places"),
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, "At least one updatable field is required");

export const listQuerySchema = z.object({ search: z.string().trim().max(200).optional() });

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
