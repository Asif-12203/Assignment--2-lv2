import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import * as controller from "./event.controller";

export const eventRouter = Router();
const organizerOnly = [authenticate, authorize("organizer")];

eventRouter.post("/", organizerOnly, controller.create);
eventRouter.get("/", controller.list);
eventRouter.get("/:id", controller.getById);
eventRouter.patch("/:id", organizerOnly, controller.update);
eventRouter.delete("/:id", organizerOnly, controller.remove);
