import { PoolClient } from "pg";
import { pool } from "../../config/db";
import type { CreateEventInput, UpdateEventInput } from "./event.validation";

export interface EventRow {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface Organizer {
  id: number;
  name: string;
  email: string;
}

export async function create(input: CreateEventInput, organizerId: number): Promise<EventRow> {
  const { rows } = await pool.query<EventRow>(
    `INSERT INTO events
       (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8) RETURNING *`,
    [input.title, input.description, input.category, input.date, input.location,
      input.total_seats, input.price, organizerId],
  );
  return rows[0]!;
}

export async function findAll(search?: string): Promise<EventRow[]> {
  // Escape LIKE wildcards so that "%" and "_" are matched literally
  const pattern = search ? `%${search.replace(/[\\%_]/g, "\\$&")}%` : null;
  const { rows } = await pool.query<EventRow>(
    `SELECT * FROM events
     WHERE $1::text IS NULL OR title ILIKE $1 OR description ILIKE $1
     ORDER BY created_at DESC, id DESC`,
    [pattern],
  );
  return rows;
}

export async function findById(id: number): Promise<EventRow | undefined> {
  const { rows } = await pool.query<EventRow>("SELECT * FROM events WHERE id = $1", [id]);
  return rows[0];
}

export async function findOrganizer(id: number): Promise<Organizer | undefined> {
  const { rows } = await pool.query<Organizer>("SELECT id, name, email FROM users WHERE id = $1", [id]);
  return rows[0];
}

/** Locks the row until the transaction ends, so concurrent requests cannot oversell seats. */
export async function findByIdForUpdate(client: PoolClient, id: number): Promise<EventRow | undefined> {
  const { rows } = await client.query<EventRow>("SELECT * FROM events WHERE id = $1 FOR UPDATE", [id]);
  return rows[0];
}

export async function countSold(client: PoolClient, eventId: number): Promise<number> {
  const { rows } = await client.query<{ sold: string }>(
    "SELECT COALESCE(SUM(tickets_booked), 0) AS sold FROM bookings WHERE event_id = $1 AND status = $2",
    [eventId, "confirmed"],
  );
  return Number(rows[0]!.sold);
}

export async function update(
  client: PoolClient,
  id: number,
  changes: UpdateEventInput & { available_seats?: number },
): Promise<EventRow> {
  // Column names come from the Zod schema (unknown keys are stripped); values are parameterized
  const entries = Object.entries(changes).filter(([, value]) => value !== undefined);
  const assignments = entries.map(([column], index) => `${column} = $${index + 1}`);
  const { rows } = await client.query<EventRow>(
    `UPDATE events SET ${assignments.join(", ")}, updated_at = NOW()
     WHERE id = $${entries.length + 1} RETURNING *`,
    [...entries.map(([, value]) => value), id],
  );
  return rows[0]!;
}

export async function changeSeats(client: PoolClient, id: number, delta: number): Promise<void> {
  await client.query(
    "UPDATE events SET available_seats = available_seats + $1, updated_at = NOW() WHERE id = $2",
    [delta, id],
  );
}

export async function remove(client: PoolClient, id: number): Promise<void> {
  await client.query("DELETE FROM events WHERE id = $1", [id]);
}
