import type { AiMealPlanResponse, HouseholdSettings, IngredientQuantity } from "@smart-meals/shared";

export interface AIProvider {
  generateMealPlan(input: {
    household: HouseholdSettings;
    inventory: IngredientQuantity[];
    startDate: string;
  }): Promise<AiMealPlanResponse>;
  generateGroceryList(input: { mealPlan: AiMealPlanResponse["mealPlan"]; inventory: IngredientQuantity[] }): Promise<IngredientQuantity[]>;
  suggestSubstitutions(input: { ingredientName: string; dietPreference: HouseholdSettings["dietPreference"] }): Promise<string[]>;
}
