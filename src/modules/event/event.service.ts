import { PoolClient } from "pg";
import { withTransaction } from "../../config/db";
import { AppError } from "../../utils/AppError";
import * as repository from "./event.repository";
import type { CreateEventInput, UpdateEventInput } from "./event.validation";

export const create = (input: CreateEventInput, organizerId: number) =>
  repository.create(input, organizerId);

export const list = (search?: string) => repository.findAll(search);

export async function getById(id: number) {
  const event = await repository.findById(id);
  if (!event) throw new AppError(404, "Event not found");

  const organizer = await repository.findOrganizer(event.organizer_id);
  const { created_at, updated_at, ...rest } = event;
  return { ...rest, organizer, created_at, updated_at };
}

async function findOwned(client: PoolClient, id: number, userId: number) {
  const event = await repository.findByIdForUpdate(client, id);
  if (!event) throw new AppError(404, "Event not found");
  if (event.organizer_id !== userId) throw new AppError(403, "You can only manage your own events");
  return event;
}

export const update = (id: number, userId: number, input: UpdateEventInput) =>
  withTransaction(async (client) => {
    await findOwned(client, id, userId);

    let availableSeats: number | undefined;
    if (input.total_seats !== undefined) {
      availableSeats = input.total_seats - (await repository.countSold(client, id));
      if (availableSeats < 0) {
        throw new AppError(400, "Total seats cannot be lower than tickets already sold");
      }
    }

    return repository.update(client, id, { ...input, available_seats: availableSeats });
  });

export const remove = (id: number, userId: number) =>
  withTransaction(async (client) => {
    await findOwned(client, id, userId);
    if ((await repository.countSold(client, id)) > 0) {
      throw new AppError(400, "Cannot delete an event with confirmed bookings");
    }
    await repository.remove(client, id);
  });
