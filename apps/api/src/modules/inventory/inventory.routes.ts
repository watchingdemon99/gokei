import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { createInventory, deleteInventory, listInventory, updateInventory } from "./inventory.controller.js";
import { inventoryCreateSchema, inventoryDeleteSchema, inventoryUpdateSchema } from "./inventory.schemas.js";

export const inventoryRouter = Router();

inventoryRouter.use(requireAuth);
inventoryRouter.get("/", listInventory);
inventoryRouter.post("/", validate(inventoryCreateSchema), createInventory);
inventoryRouter.put("/:id", validate(inventoryUpdateSchema), updateInventory);
inventoryRouter.delete("/:id", validate(inventoryDeleteSchema), deleteInventory);
