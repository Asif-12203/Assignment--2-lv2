import express from "express";
import { errorHandler, notFound } from "./middleware/error.middleware";
import { authRouter } from "./modules/auth/auth.route";
import { bookingRouter } from "./modules/booking/booking.route";
import { eventRouter } from "./modules/event/event.route";

export const app = express();

app.use(express.json());
app.get("/", (_req, res) => {
  res.json({ success: true, message: "EventHive API is running", data: null });
});
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);
app.use(notFound);
app.use(errorHandler);
export default app;
