import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { errorHandler } from "./middleware/error-handler.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { inventoryRouter } from "./modules/inventory/inventory.routes.js";
import { mealPlanRouter } from "./modules/meal-plans/meal-plan.routes.js";
import { notificationRouter } from "./modules/notifications/notification.routes.js";
import { shoppingRouter } from "./modules/shopping/shopping.routes.js";

export const createApp = () => {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.WEB_ORIGIN, credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  app.use(pinoHttp({ logger }));
  app.use(rateLimit({ windowMs: 60_000, limit: 120 }));

  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.use("/auth", authRouter);
  app.use("/inventory", inventoryRouter);
  app.use("/meal-plans", mealPlanRouter);
  app.use("/shopping-list", shoppingRouter);
  app.use("/notifications", notificationRouter);
  app.use(errorHandler);

  return app;
};
