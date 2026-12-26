# EventHive API

Backend for community events and ticket booking, with seat inventory and role-based access.

**Stack:** Node.js, TypeScript (strict), Express 5, PostgreSQL (`pg`, raw parameterized SQL), bcrypt, JWT, Zod.

- Live URL: _add after deployment_
- Interview video: _add your link_

## Setup

```bash
npm install
cp .env.example .env   # fill in your values
npm run db:init        # create the tables
npm run dev            # or: npm run build && npm start
```

## Environment variables

| Name | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Token signing secret |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| `PORT` | Server port |

## Endpoints (base `/api/v1`)

Protected routes take `Authorization: Bearer <token>` or `Authorization: <token>`.

| Method | Path | Access | Body / query | Success | Errors |
|---|---|---|---|---|---|
| POST | `/auth/signup` | Public | `name, email, password, role?` | 201 | 400, 409 |
| POST | `/auth/login` | Public | `email, password` | 200 | 400, 401 |
| POST | `/events` | Organizer | `title, description, category, date, location, total_seats, price` | 201 | 400, 401, 403 |
| GET | `/events` | Public | `?search=` | 200 | |
| GET | `/events/:id` | Public | | 200 | 400, 404 |
| PATCH | `/events/:id` | Owner organizer | any event field (at least one) | 200 | 400, 401, 403, 404 |
| DELETE | `/events/:id` | Owner organizer | | 200 | 400, 401, 403, 404 |
| POST | `/bookings` | Authenticated | `event_id, tickets_booked` | 201 | 400, 401, 403, 404 |
| GET | `/bookings` | Authenticated | | 200 | 401 |
| PATCH | `/bookings/:id/cancel` | Booking owner | | 200 | 400, 401, 403, 404, 409 |

Success: `{ "success": true, "message": "...", "data": ... }`
Error: `{ "success": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }`

## Deployment (Vercel + Neon)

1. Create a Neon database and copy the **pooled** connection string.
2. Put it in `.env` and run `npm run db:init` once.
3. Push the code to GitHub and import the repo at https://vercel.com/new.
4. Add `DATABASE_URL`, `JWT_SECRET` and `JWT_EXPIRES_IN` as environment variables, then deploy.

Vercel detects the Express app from the default export in `src/app.ts`.
