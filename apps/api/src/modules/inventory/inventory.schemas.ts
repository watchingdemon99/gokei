import { z } from "zod";

const itemBody = z.object({
  ingredientName: z.string().min(2),
  category: z.string().min(2).default("Pantry"),
  quantity: z.number().nonnegative(),
  unit: z.string().min(1).default("g"),
  expiryDate: z.string().datetime().optional(),
  isSpecial: z.boolean().default(false)
});

export const inventoryCreateSchema = z.object({ body: itemBody });
export const inventoryUpdateSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: itemBody.partial()
});
export const inventoryDeleteSchema = z.object({ params: z.object({ id: z.string().uuid() }) });
