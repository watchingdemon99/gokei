import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { listNotifications } from "./notification.controller.js";

export const notificationRouter = Router();
notificationRouter.use(requireAuth);
notificationRouter.get("/", listNotifications);
