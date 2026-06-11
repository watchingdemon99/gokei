import type { PrismaClient } from "@prisma/client";

export class InventoryRepository {
  constructor(private readonly db: PrismaClient) {}

  list(householdId: string) {
    return this.db.inventory.findMany({
      where: { householdId },
      include: { ingredient: true },
      orderBy: [{ expiryDate: "asc" }, { ingredient: { name: "asc" } }]
    });
  }

  async create(householdId: string, input: {
    ingredientName: string;
    category: string;
    quantity: number;
    unit: string;
    expiryDate?: string;
    isSpecial?: boolean;
  }) {
    const ingredient = await this.db.ingredient.upsert({
      where: { name: input.ingredientName.toLowerCase() },
      create: { name: input.ingredientName.toLowerCase(), category: input.category, isSpecial: input.isSpecial ?? false },
      update: { category: input.category, isSpecial: input.isSpecial ?? false }
    });

    return this.db.inventory.create({
      data: {
        householdId,
        ingredientId: ingredient.id,
        quantity: input.quantity,
        unit: input.unit,
        expiryDate: input.expiryDate ? new Date(input.expiryDate) : undefined
      },
      include: { ingredient: true }
    });
  }

  update(id: string, householdId: string, input: { quantity?: number; unit?: string; expiryDate?: string }) {
    return this.db.inventory.update({
      where: { id, householdId },
      data: {
        quantity: input.quantity,
        unit: input.unit,
        expiryDate: input.expiryDate ? new Date(input.expiryDate) : undefined
      },
      include: { ingredient: true }
    });
  }

  delete(id: string, householdId: string) {
    return this.db.inventory.delete({ where: { id, householdId } });
  }
}
