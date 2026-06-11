import type { IngredientQuantity } from "@smart-meals/shared";
import type { PrismaClient } from "@prisma/client";

export class ShoppingRepository {
  constructor(private readonly db: PrismaClient) {}

  latest(householdId: string) {
    return this.db.shoppingList.findFirst({
      where: { householdId },
      include: { items: true },
      orderBy: { createdAt: "desc" }
    });
  }

  create(householdId: string, items: IngredientQuantity[]) {
    return this.db.shoppingList.create({
      data: {
        householdId,
        items: {
          create: items.map((item) => ({
            ingredientName: item.ingredientName,
            quantity: item.quantity,
            unit: item.unit,
            category: item.category,
            isSpecial: item.isSpecial
          }))
        }
      },
      include: { items: true }
    });
  }
}
