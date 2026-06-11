import type { HouseholdSettings, IngredientQuantity } from "@smart-meals/shared";

export const buildMealPlanPrompt = (input: {
  household: HouseholdSettings;
  inventory: IngredientQuantity[];
  startDate: string;
}) => `Generate a 7 day Indian meal plan for lunch and dinner only.
Household size: ${input.household.householdSize}
Diet: ${input.household.dietPreference}
Region preference: ${input.household.region}
Budget: ${input.household.budgetLevel}
Start date: ${input.startDate}
Inventory JSON: ${JSON.stringify(input.inventory)}

Rules:
- Avoid repetitive meals.
- Prefer seasonal Indian vegetables and healthy options.
- Reuse ingredients to reduce waste and cost.
- Detect missing, low-stock, expiring, and special ingredients.
- Special ingredients include imported ingredients, specialty sauces, rare spices, festival-specific ingredients, and hard-to-find vegetables.
- Scale quantities for household size.
- Return only valid JSON in this shape:
{
  "mealPlan": [],
  "groceryList": [],
  "missingIngredients": [],
  "specialIngredients": [],
  "notifications": []
}`;
