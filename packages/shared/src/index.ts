import { z } from "zod";

export const dietPreferenceSchema = z.enum(["VEGETARIAN", "NON_VEGETARIAN"]);
export type DietPreference = z.infer<typeof dietPreferenceSchema>;

export const mealTypeSchema = z.enum(["LUNCH", "DINNER"]);
export type MealType = z.infer<typeof mealTypeSchema>;

export const householdSettingsSchema = z.object({
  householdSize: z.number().int().min(1).max(6),
  dietPreference: dietPreferenceSchema,
  region: z.string().min(2).default("Indian"),
  budgetLevel: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM")
});

export const ingredientQuantitySchema = z.object({
  ingredientName: z.string(),
  quantity: z.number().nonnegative(),
  unit: z.string(),
  category: z.string().optional(),
  expiryDate: z.string().datetime().optional(),
  isSpecial: z.boolean().default(false)
});

export const plannedMealSchema = z.object({
  date: z.string(),
  lunch: z.object({
    name: z.string(),
    cuisine: z.string(),
    caloriesEstimate: z.number().optional(),
    ingredients: z.array(ingredientQuantitySchema)
  }),
  dinner: z.object({
    name: z.string(),
    cuisine: z.string(),
    caloriesEstimate: z.number().optional(),
    ingredients: z.array(ingredientQuantitySchema)
  })
});

export const aiMealPlanResponseSchema = z.object({
  mealPlan: z.array(plannedMealSchema),
  groceryList: z.array(ingredientQuantitySchema),
  missingIngredients: z.array(ingredientQuantitySchema),
  specialIngredients: z.array(ingredientQuantitySchema),
  notifications: z.array(
    z.object({
      type: z.enum(["SPECIAL_INGREDIENT", "LOW_STOCK", "EXPIRY", "SHOPPING_REMINDER", "INFO"]),
      message: z.string()
    })
  )
});

export type IngredientQuantity = z.infer<typeof ingredientQuantitySchema>;
export type PlannedMeal = z.infer<typeof plannedMealSchema>;
export type AiMealPlanResponse = z.infer<typeof aiMealPlanResponseSchema>;
export type HouseholdSettings = z.infer<typeof householdSettingsSchema>;

export const apiErrorSchema = z.object({
  message: z.string(),
  code: z.string().optional(),
  details: z.unknown().optional()
});
