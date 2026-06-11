import type { RequestHandler } from "express";
import { prisma } from "../../config/prisma.js";
import { HttpError } from "../../utils/http-error.js";
import { InventoryRepository } from "./inventory.repository.js";

const repo = new InventoryRepository(prisma);
const householdId = (req: Parameters<RequestHandler>[0]) => {
  if (!req.user?.householdId) throw new HttpError(400, "Household is required", "HOUSEHOLD_REQUIRED");
  return req.user.householdId;
};

export const listInventory: RequestHandler = async (req, res, next) => {
  try {
    res.json(await repo.list(householdId(req)));
  } catch (error) {
    next(error);
  }
};

export const createInventory: RequestHandler = async (req, res, next) => {
  try {
    res.status(201).json(await repo.create(householdId(req), req.body));
  } catch (error) {
    next(error);
  }
};

export const updateInventory: RequestHandler = async (req, res, next) => {
  try {
    res.json(await repo.update(req.params.id, householdId(req), req.body));
  } catch (error) {
    next(error);
  }
};

export const deleteInventory: RequestHandler = async (req, res, next) => {
  try {
    await repo.delete(req.params.id, householdId(req));
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
