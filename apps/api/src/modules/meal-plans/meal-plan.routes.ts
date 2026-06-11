import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { generateMealPlan, listMealPlans } from "./meal-plan.controller.js";
import { generateMealPlanSchema } from "./meal-plan.schemas.js";

export const mealPlanRouter = Router();
mealPlanRouter.use(requireAuth);
mealPlanRouter.get("/", listMealPlans);
mealPlanRouter.post("/generate", validate(generateMealPlanSchema), generateMealPlan);
