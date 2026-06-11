import type { HouseholdSettings, IngredientQuantity } from "@smart-meals/shared";
import { NotificationRepository } from "../notifications/notification.repository.js";
import { ShoppingRepository } from "../shopping/shopping.repository.js";
import type { AIProvider } from "../ai/ai-provider.js";
import type { MealPlanRepository } from "./meal-plan.repository.js";
import { HttpError } from "../../utils/http-error.js";

export class MealPlanService {
  constructor(
    private readonly repo: MealPlanRepository,
    private readonly shoppingRepo: ShoppingRepository,
    private readonly notificationRepo: NotificationRepository,
    private readonly ai: AIProvider
  ) {}

  list(householdId: string) {
    return this.repo.list(householdId);
  }

  async generate(
    householdId: string,
    input: { startDate: string; householdSize?: number; dietPreference?: "VEGETARIAN" | "NON_VEGETARIAN"; region: string; budgetLevel: "LOW" | "MEDIUM" | "HIGH" }
  ) {
    const household = await this.repo.household(householdId);
    if (!household) throw new HttpError(404, "Household not found", "HOUSEHOLD_NOT_FOUND");

    const settings: HouseholdSettings = {
      householdSize: input.householdSize ?? household.householdSize,
      dietPreference: input.dietPreference ?? household.dietPreference,
      region: input.region,
      budgetLevel: input.budgetLevel
    };

    const inventory = (await this.repo.inventory(householdId)).map<IngredientQuantity>((item) => ({
      ingredientName: item.ingredient.name,
      category: item.ingredient.category,
      quantity: item.quantity,
      unit: item.unit,
      expiryDate: item.expiryDate?.toISOString(),
      isSpecial: item.ingredient.isSpecial
    }));

    const expiringSoon = inventory
      .filter((item) => item.expiryDate && new Date(item.expiryDate).getTime() - Date.now() < 3 * 24 * 60 * 60 * 1000)
      .map((item) => ({ type: "EXPIRY" as const, message: `${item.ingredientName} expires soon. Use it early in the plan.` }));
    const lowStock = inventory
      .filter((item) => item.quantity < 100)
      .map((item) => ({ type: "LOW_STOCK" as const, message: `${item.ingredientName} is running low.` }));

    const response = await this.ai.generateMealPlan({ household: settings, inventory, startDate: input.startDate });
    await this.repo.saveGeneratedPlan(householdId, response);
    await this.shoppingRepo.create(householdId, response.missingIngredients.length ? response.missingIngredients : response.groceryList);
    await this.notificationRepo.createMany(householdId, [...response.notifications, ...expiringSoon, ...lowStock]);

    return { ...response, notifications: [...response.notifications, ...expiringSoon, ...lowStock] };
  }
}
