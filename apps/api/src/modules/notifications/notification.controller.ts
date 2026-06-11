import type { RequestHandler } from "express";
import { prisma } from "../../config/prisma.js";
import { HttpError } from "../../utils/http-error.js";
import { NotificationRepository } from "./notification.repository.js";

const repo = new NotificationRepository(prisma);

export const listNotifications: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user?.householdId) throw new HttpError(400, "Household is required", "HOUSEHOLD_REQUIRED");
    res.json(await repo.list(req.user.householdId));
  } catch (error) {
    next(error);
  }
};
