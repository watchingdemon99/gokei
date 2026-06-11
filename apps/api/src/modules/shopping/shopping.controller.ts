import type { RequestHandler } from "express";
import { prisma } from "../../config/prisma.js";
import { HttpError } from "../../utils/http-error.js";
import { ShoppingRepository } from "./shopping.repository.js";

const repo = new ShoppingRepository(prisma);

export const getShoppingList: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user?.householdId) throw new HttpError(400, "Household is required", "HOUSEHOLD_REQUIRED");
    res.json(await repo.latest(req.user.householdId));
  } catch (error) {
    next(error);
  }
};
