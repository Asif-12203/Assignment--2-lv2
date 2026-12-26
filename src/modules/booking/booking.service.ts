import { withTransaction } from "../../config/db";
import { AppError } from "../../utils/AppError";
import * as events from "../event/event.repository";
import * as repository from "./booking.repository";
import type { CreateBookingInput } from "./booking.validation";

export const create = (input: CreateBookingInput, userId: number) =>
  withTransaction(async (client) => {
    const event = await events.findByIdForUpdate(client, input.event_id);
    if (!event) throw new AppError(404, "Event not found");
    if (event.organizer_id === userId) throw new AppError(403, "You cannot book your own event");
    if (event.date.getTime() <= Date.now()) throw new AppError(400, "This event has already passed");
    if (event.available_seats < input.tickets_booked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    await events.changeSeats(client, event.id, -input.tickets_booked);
    return repository.create(client, event.id, userId, input.tickets_booked, event.price);
  });

export const listMine = (userId: number) => repository.findByAttendee(userId);

export const cancel = (bookingId: number, userId: number) =>
  withTransaction(async (client) => {
    const booking = await repository.findByIdForUpdate(client, bookingId);
    if (!booking) throw new AppError(404, "Booking not found");
    if (booking.attendee_id !== userId) throw new AppError(403, "You can only cancel your own bookings");
    if (booking.status === "cancelled") throw new AppError(409, "Booking is already cancelled");

    const event = await events.findByIdForUpdate(client, booking.event_id);
    if (!event) throw new AppError(404, "Event not found");
    if (event.date.getTime() <= Date.now()) {
      throw new AppError(400, "Cannot cancel a booking after the event has started");
    }

    await events.changeSeats(client, event.id, booking.tickets_booked);
    return repository.cancel(client, booking.id);
  });
