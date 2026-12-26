import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import * as controller from "./booking.controller";

export const bookingRouter = Router();

bookingRouter.use(authenticate);
bookingRouter.post("/", controller.create);
bookingRouter.get("/", controller.listMine);
bookingRouter.patch("/:id/cancel", controller.cancel);
