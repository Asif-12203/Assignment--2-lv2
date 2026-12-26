import { Request, Response } from "express";
import { currentUser } from "../../middleware/auth.middleware";
import { sendSuccess } from "../../utils/response";
import { parse, parseId } from "../../utils/validation";
import * as service from "./booking.service";
import { createBookingSchema } from "./booking.validation";

export async function create(req: Request, res: Response): Promise<void> {
  const booking = await service.create(parse(createBookingSchema, req.body), currentUser(req).id);
  sendSuccess(res, 201, "Tickets booked successfully", booking);
}

export async function listMine(req: Request, res: Response): Promise<void> {
  const bookings = await service.listMine(currentUser(req).id);
  sendSuccess(res, 200, "Bookings retrieved successfully", bookings);
}

export async function cancel(req: Request, res: Response): Promise<void> {
  const booking = await service.cancel(parseId(req.params), currentUser(req).id);
  sendSuccess(res, 200, "Booking cancelled successfully", booking);
}
