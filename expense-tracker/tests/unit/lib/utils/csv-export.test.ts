import { describe, it, expect } from "vitest";
import { generateCSV } from "@/lib/utils/csv-export";
import { TransactionWithCategory } from "@/lib/types";

describe("generateCSV", () => {
  it("should generate CSV with headers", () => {
    const transactions: TransactionWithCategory[] = [];
    const csv = generateCSV(transactions);

    expect(csv).toContain("Date,Type,Category,Amount,Description");
  });

  it("should generate CSV rows from transactions", () => {
    const transactions: TransactionWithCategory[] = [
      {
        id: "1",
        date: new Date(2026, 0, 29),
        type: "expense",
        amount: "50000" as any,
        description: "Lunch",
        categoryId: "cat1",
        category: {
          id: "cat1",
          name: "Food & Dining",
          type: "expense",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const csv = generateCSV(transactions);
    expect(csv).toContain("29/01/2026,expense,Food & Dining,50000,Lunch");
  });

  it("should handle special characters with proper escaping", () => {
    const transactions: TransactionWithCategory[] = [
      {
        id: "1",
        date: new Date(2026, 0, 29),
        type: "income",
        amount: "100000" as any,
        description: 'Payment for "consulting"',
        categoryId: "cat1",
        category: {
          id: "cat1",
          name: "Freelance",
          type: "income",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const csv = generateCSV(transactions);
    expect(csv).toContain('"Payment for ""consulting"""');
  });

  it("should handle commas in description", () => {
    const transactions: TransactionWithCategory[] = [
      {
        id: "1",
        date: new Date(2026, 0, 29),
        type: "expense",
        amount: "25000" as any,
        description: "Coffee, snacks, and water",
        categoryId: "cat1",
        category: {
          id: "cat1",
          name: "Food & Dining",
          type: "expense",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const csv = generateCSV(transactions);
    expect(csv).toContain('"Coffee, snacks, and water"');
  });

  it("should handle empty description", () => {
    const transactions: TransactionWithCategory[] = [
      {
        id: "1",
        date: new Date(2026, 0, 29),
        type: "expense",
        amount: "30000" as any,
        description: null,
        categoryId: "cat1",
        category: {
          id: "cat1",
          name: "Transportation",
          type: "expense",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const csv = generateCSV(transactions);
    expect(csv).toContain("29/01/2026,expense,Transportation,30000,");
  });

  it("should add BOM for Excel compatibility", () => {
    const transactions: TransactionWithCategory[] = [];
    const csv = generateCSV(transactions);

    // BOM is \uFEFF
    expect(csv.charCodeAt(0)).toBe(0xfeff);
  });
});
