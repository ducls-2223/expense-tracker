import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const { Pool } = pg;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // Default income categories
  const incomeCategories = [
    { name: "Salary", type: "income" as const },
    { name: "Freelance", type: "income" as const },
    { name: "Investment", type: "income" as const },
    { name: "Other Income", type: "income" as const },
  ];

  // Default expense categories
  const expenseCategories = [
    { name: "Food & Dining", type: "expense" as const },
    { name: "Transportation", type: "expense" as const },
    { name: "Shopping", type: "expense" as const },
    { name: "Entertainment", type: "expense" as const },
    { name: "Bills & Utilities", type: "expense" as const },
    { name: "Healthcare", type: "expense" as const },
    { name: "Education", type: "expense" as const },
    { name: "Other Expense", type: "expense" as const },
  ];

  // Create all categories
  for (const category of [...incomeCategories, ...expenseCategories]) {
    await prisma.category.upsert({
      where: { name: category.name },
      update: {},
      create: category,
    });
  }

  console.log("Seeding completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
