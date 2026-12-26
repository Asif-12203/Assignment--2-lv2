import { PoolClient } from "pg";
import { pool } from "../../config/db";

export interface BookingRow {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: "confirmed" | "cancelled";
  created_at: Date;
  updated_at: Date;
}

export interface BookingWithEvent {
  id: number;
  event: { id: number; title: string; date: string; location: string };
  tickets_booked: number;
  total_price: string;
  status: "confirmed" | "cancelled";
  created_at: Date;
}

export async function create(
  client: PoolClient,
  eventId: number,
  attendeeId: number,
  tickets: number,
  unitPrice: string,
): Promise<BookingRow> {
  // Multiplying as NUMERIC in SQL avoids floating point rounding errors
  const { rows } = await client.query<BookingRow>(
    `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
     VALUES ($1, $2, $3::int, $3::int * $4::numeric) RETURNING *`,
    [eventId, attendeeId, tickets, unitPrice],
  );
  return rows[0]!;
}

export async function findByAttendee(attendeeId: number): Promise<BookingWithEvent[]> {
  const { rows } = await pool.query<BookingWithEvent>(
    `SELECT b.id,
            json_build_object('id', e.id, 'title', e.title, 'date', e.date, 'location', e.location) AS event,
            b.tickets_booked, b.total_price, b.status, b.created_at
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC, b.id DESC`,
    [attendeeId],
  );
  // json_build_object formats dates as "+00:00"; convert to the "...Z" format used elsewhere
  return rows.map((row) => ({
    ...row,
    event: { ...row.event, date: new Date(row.event.date).toISOString() },
  }));
}

export async function findByIdForUpdate(client: PoolClient, id: number): Promise<BookingRow | undefined> {
  const { rows } = await client.query<BookingRow>("SELECT * FROM bookings WHERE id = $1 FOR UPDATE", [id]);
  return rows[0];
}

export async function cancel(client: PoolClient, id: number): Promise<BookingRow> {
  const { rows } = await client.query<BookingRow>(
    "UPDATE bookings SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *",
    ["cancelled", id],
  );
  return rows[0]!;
}
