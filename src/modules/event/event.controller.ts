import { Request, Response } from "express";
import { currentUser } from "../../middleware/auth.middleware";
import { sendSuccess } from "../../utils/response";
import { parse, parseId } from "../../utils/validation";
import * as service from "./event.service";
import { createEventSchema, listQuerySchema, updateEventSchema } from "./event.validation";

export async function create(req: Request, res: Response): Promise<void> {
  const event = await service.create(parse(createEventSchema, req.body), currentUser(req).id);
  sendSuccess(res, 201, "Event created successfully", event);
}

export async function list(req: Request, res: Response): Promise<void> {
  const { search } = parse(listQuerySchema, req.query);
  sendSuccess(res, 200, "Events retrieved successfully", await service.list(search));
}

export async function getById(req: Request, res: Response): Promise<void> {
  sendSuccess(res, 200, "Event retrieved successfully", await service.getById(parseId(req.params)));
}

export async function update(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params);
  const input = parse(updateEventSchema, req.body);
  const event = await service.update(id, currentUser(req).id, input);
  sendSuccess(res, 200, "Event updated successfully", event);
}

export async function remove(req: Request, res: Response): Promise<void> {
  await service.remove(parseId(req.params), currentUser(req).id);
  sendSuccess(res, 200, "Event deleted successfully", null);
}
