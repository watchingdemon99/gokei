import {
  aiMealPlanResponseSchema,
  type AiMealPlanResponse,
  type HouseholdSettings,
  type IngredientQuantity
} from "@smart-meals/shared";
import type { AIProvider } from "./ai-provider.js";

const vegetarianLunches = ["Rajma chawal", "Vegetable sambar rice", "Paneer bhurji roti", "Chole with jeera rice", "Masala khichdi", "Aloo gobi roti", "Curd rice with poriyal"];
const vegetarianDinners = ["Dal tadka with phulka", "Palak paneer", "Vegetable pulao with raita", "Baingan bharta roti", "Matar paneer", "Lemon rice with sprouts", "Moong dal dosa"];
const nonVegLunches = ["Chicken curry rice", "Egg bhurji roti", "Fish curry rice", "Chicken biryani", "Keema matar roti", "Egg curry rice", "Pepper chicken with millet roti"];
const nonVegDinners = ["Tandoori chicken with salad", "Prawn masala rice", "Chicken stew appam", "Egg fried rice Indian style", "Fish tikka with dal", "Chicken saag roti", "Mutton curry with rice"];

const baseIngredients: Record<string, IngredientQuantity[]> = {
  "Rajma chawal": [
    { ingredientName: "rajma", quantity: 80, unit: "g", category: "Pulses", isSpecial: false },
    { ingredientName: "rice", quantity: 90, unit: "g", category: "Grains", isSpecial: false }
  ],
  "Vegetable sambar rice": [
    { ingredientName: "toor dal", quantity: 60, unit: "g", category: "Pulses", isSpecial: false },
    { ingredientName: "drumstick", quantity: 50, unit: "g", category: "Vegetables", isSpecial: true }
  ],
  "Paneer bhurji roti": [
    { ingredientName: "paneer", quantity: 75, unit: "g", category: "Dairy", isSpecial: false },
    { ingredientName: "atta", quantity: 80, unit: "g", category: "Grains", isSpecial: false }
  ],
  "Chicken curry rice": [
    { ingredientName: "chicken", quantity: 140, unit: "g", category: "Meat", isSpecial: false },
    { ingredientName: "rice", quantity: 90, unit: "g", category: "Grains", isSpecial: false }
  ],
  "Fish curry rice": [
    { ingredientName: "fish", quantity: 130, unit: "g", category: "Seafood", isSpecial: false },
    { ingredientName: "kokum", quantity: 5, unit: "g", category: "Spices", isSpecial: true }
  ]
};

const defaultIngredients = (meal: string): IngredientQuantity[] => [
  { ingredientName: "onion", quantity: 50, unit: "g", category: "Vegetables", isSpecial: false },
  { ingredientName: "tomato", quantity: 50, unit: "g", category: "Vegetables", isSpecial: false },
  { ingredientName: "turmeric", quantity: 2, unit: "g", category: "Spices", isSpecial: false },
  ...(baseIngredients[meal] ?? [{ ingredientName: meal.toLowerCase().split(" ")[0], quantity: 80, unit: "g", category: "Pantry", isSpecial: false }])
];

export class MockAIProvider implements AIProvider {
  async generateMealPlan(input: {
    household: HouseholdSettings;
    inventory: IngredientQuantity[];
    startDate: string;
  }): Promise<AiMealPlanResponse> {
    const lunches = input.household.dietPreference === "VEGETARIAN" ? vegetarianLunches : nonVegLunches;
    const dinners = input.household.dietPreference === "VEGETARIAN" ? vegetarianDinners : nonVegDinners;
    const scale = input.household.householdSize;
    const inventoryNames = new Set(input.inventory.map((item) => item.ingredientName.toLowerCase()));
    const mealPlan = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(input.startDate);
      date.setDate(date.getDate() + index);
      const lunchName = lunches[index % lunches.length];
      const dinnerName = dinners[(index + 2) % dinners.length];
      const withScale = (meal: string) => defaultIngredients(meal).map((item) => ({ ...item, quantity: item.quantity * scale }));
      return {
        date: date.toISOString().slice(0, 10),
        lunch: { name: lunchName, cuisine: "Indian", caloriesEstimate: 520, ingredients: withScale(lunchName) },
        dinner: { name: dinnerName, cuisine: "Indian", caloriesEstimate: 480, ingredients: withScale(dinnerName) }
      };
    });

    const allIngredients = mealPlan.flatMap((day) => [...day.lunch.ingredients, ...day.dinner.ingredients]);
    const groceryList = this.mergeIngredients(allIngredients);
    const missingIngredients = groceryList.filter((item) => !inventoryNames.has(item.ingredientName.toLowerCase()));
    const specialIngredients = groceryList.filter((item) => item.isSpecial);
    const notifications = [
      ...specialIngredients.map((item) => ({
        type: "SPECIAL_INGREDIENT" as const,
        message: `${item.ingredientName} may need advance purchase for this week's plan.`
      })),
      { type: "SHOPPING_REMINDER" as const, message: "Weekly grocery shopping is recommended before the plan starts." }
    ];

    return aiMealPlanResponseSchema.parse({ mealPlan, groceryList, missingIngredients, specialIngredients, notifications });
  }

  async generateGroceryList(input: { mealPlan: AiMealPlanResponse["mealPlan"] }) {
    return this.mergeIngredients(input.mealPlan.flatMap((day) => [...day.lunch.ingredients, ...day.dinner.ingredients]));
  }

  async suggestSubstitutions(input: { ingredientName: string }) {
    const substitutions: Record<string, string[]> = {
      paneer: ["tofu", "mushroom", "boiled chana"],
      kokum: ["tamarind", "amchur", "lemon juice"],
      drumstick: ["bottle gourd", "pumpkin", "okra"],
      chicken: ["paneer", "soya chunks", "mushrooms"]
    };
    return substitutions[input.ingredientName.toLowerCase()] ?? ["seasonal local vegetable", "lentils", "sprouts"];
  }

  private mergeIngredients(items: IngredientQuantity[]) {
    const map = new Map<string, IngredientQuantity>();
    for (const item of items) {
      const key = `${item.ingredientName}:${item.unit}`;
      const existing = map.get(key);
      map.set(key, existing ? { ...existing, quantity: existing.quantity + item.quantity, isSpecial: existing.isSpecial || item.isSpecial } : item);
    }
    return [...map.values()];
  }
}
