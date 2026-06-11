import type { AiMealPlanResponse } from "@smart-meals/shared";
import type { PrismaClient } from "@prisma/client";

export class MealPlanRepository {
  constructor(private readonly db: PrismaClient) {}

  list(householdId: string) {
    return this.db.mealPlan.findMany({ where: { householdId }, orderBy: { date: "asc" } });
  }

  household(householdId: string) {
    return this.db.household.findUnique({ where: { id: householdId }, include: { user: true } });
  }

  inventory(householdId: string) {
    return this.db.inventory.findMany({ where: { householdId }, include: { ingredient: true } });
  }

  async saveGeneratedPlan(householdId: string, response: AiMealPlanResponse) {
    await this.db.$transaction(
      response.mealPlan.map((day) =>
        this.db.mealPlan.upsert({
          where: { householdId_date: { householdId, date: new Date(day.date) } },
          create: { householdId, date: new Date(day.date), aiPayload: day },
          update: { aiPayload: day }
        })
      )
    );
  }
}
