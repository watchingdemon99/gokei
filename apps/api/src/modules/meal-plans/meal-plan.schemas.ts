import { z } from "zod";

export const generateMealPlanSchema = z.object({
  body: z.object({
    startDate: z.string().date(),
    householdSize: z.number().int().min(1).max(6).optional(),
    dietPreference: z.enum(["VEGETARIAN", "NON_VEGETARIAN"]).optional(),
    region: z.string().min(2).default("Indian"),
    budgetLevel: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM")
  })
});
