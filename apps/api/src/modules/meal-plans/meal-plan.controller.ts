import type { RequestHandler } from "express";
import { prisma } from "../../config/prisma.js";
import { makeAIProvider } from "../ai/ai.service.js";
import { NotificationRepository } from "../notifications/notification.repository.js";
import { ShoppingRepository } from "../shopping/shopping.repository.js";
import { MealPlanRepository } from "./meal-plan.repository.js";
import { MealPlanService } from "./meal-plan.service.js";
import { HttpError } from "../../utils/http-error.js";

const service = new MealPlanService(
  new MealPlanRepository(prisma),
  new ShoppingRepository(prisma),
  new NotificationRepository(prisma),
  makeAIProvider()
);

const householdId = (req: Parameters<RequestHandler>[0]) => {
  if (!req.user?.householdId) throw new HttpError(400, "Household is required", "HOUSEHOLD_REQUIRED");
  return req.user.householdId;
};

export const listMealPlans: RequestHandler = async (req, res, next) => {
  try {
    res.json(await service.list(householdId(req)));
  } catch (error) {
    next(error);
  }
};

export const generateMealPlan: RequestHandler = async (req, res, next) => {
  try {
    res.status(201).json(await service.generate(householdId(req), req.body));
  } catch (error) {
    next(error);
  }
};
