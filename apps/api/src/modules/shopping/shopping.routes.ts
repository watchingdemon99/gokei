import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { getShoppingList } from "./shopping.controller.js";

export const shoppingRouter = Router();
shoppingRouter.use(requireAuth);
shoppingRouter.get("/", getShoppingList);
