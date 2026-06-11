import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const ingredients = [
  ["rice", "Grains", false],
  ["atta", "Grains", false],
  ["toor dal", "Pulses", false],
  ["rajma", "Pulses", false],
  ["paneer", "Dairy", false],
  ["drumstick", "Vegetables", true],
  ["kokum", "Spices", true],
  ["turmeric", "Spices", false],
  ["onion", "Vegetables", false],
  ["tomato", "Vegetables", false]
] as const;

async function main() {
  for (const [name, category, isSpecial] of ingredients) {
    await prisma.ingredient.upsert({
      where: { name },
      create: { name, category, isSpecial },
      update: { category, isSpecial }
    });
  }
}

main()
  .finally(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
