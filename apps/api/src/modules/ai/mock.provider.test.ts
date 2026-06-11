import { describe, expect, it } from "vitest";
import { MockAIProvider } from "./mock.provider.js";

describe("MockAIProvider", () => {
  it("generates a scaled 7 day Indian meal plan", async () => {
    const provider = new MockAIProvider();
    const result = await provider.generateMealPlan({
      startDate: "2026-06-15",
      household: { householdSize: 4, dietPreference: "VEGETARIAN", region: "Indian", budgetLevel: "MEDIUM" },
      inventory: [{ ingredientName: "rice", quantity: 2000, unit: "g", category: "Grains", isSpecial: false }]
    });

    expect(result.mealPlan).toHaveLength(7);
    expect(result.groceryList.length).toBeGreaterThan(0);
    expect(result.missingIngredients.some((item) => item.ingredientName === "rice")).toBe(false);
    expect(result.notifications.length).toBeGreaterThan(0);
  });
});
