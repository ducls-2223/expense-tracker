import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  getDashboardSummary,
  getCategoryBreakdown,
  getPeriodData,
} from "@/lib/actions/dashboard";
import { prisma } from "@/lib/db/prisma";
import { Prisma, TransactionType } from "@prisma/client";

// Mock Prisma
vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    transaction: {
      aggregate: vi.fn(),
      groupBy: vi.fn(),
      findMany: vi.fn(),
    },
    $queryRaw: vi.fn(),
  },
}));

describe("Dashboard Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getDashboardSummary", () => {
    it("should return correct income, expense, and balance", async () => {
      (prisma.transaction.aggregate as any)
        .mockResolvedValueOnce({
          _sum: { amount: new Prisma.Decimal(1000000) },
        })
        .mockResolvedValueOnce({
          _sum: { amount: new Prisma.Decimal(450000) },
        });

      const result = await getDashboardSummary({
        startDate: new Date("2024-01-01"),
        endDate: new Date("2024-01-31"),
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.totalIncome).toBe(1000000);
        expect(result.data.totalExpense).toBe(450000);
        expect(result.data.balance).toBe(550000);
      }
    });

    it("should handle zero transactions", async () => {
      (prisma.transaction.aggregate as any)
        .mockResolvedValueOnce({ _sum: { amount: null } })
        .mockResolvedValueOnce({ _sum: { amount: null } });

      const result = await getDashboardSummary({
        startDate: new Date("2024-01-01"),
        endDate: new Date("2024-01-31"),
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.totalIncome).toBe(0);
        expect(result.data.totalExpense).toBe(0);
        expect(result.data.balance).toBe(0);
      }
    });

    it("should handle errors gracefully", async () => {
      (prisma.transaction.aggregate as any).mockRejectedValue(
        new Error("Database error"),
      );

      const result = await getDashboardSummary({
        startDate: new Date("2024-01-01"),
        endDate: new Date("2024-01-31"),
      });

      expect(result.success).toBe(false);
    });
  });

  describe("getCategoryBreakdown", () => {
    it("should return category totals with percentages", async () => {
      (prisma.transaction.groupBy as any).mockResolvedValue([
        {
          categoryId: "cat-1",
          _sum: { amount: new Prisma.Decimal(300000) },
        },
        {
          categoryId: "cat-2",
          _sum: { amount: new Prisma.Decimal(200000) },
        },
      ]);

      (prisma.transaction.findMany as any).mockResolvedValue([
        {
          categoryId: "cat-1",
          category: {
            id: "cat-1",
            name: "Food",
            type: TransactionType.expense,
          },
        },
        {
          categoryId: "cat-2",
          category: {
            id: "cat-2",
            name: "Transport",
            type: TransactionType.expense,
          },
        },
      ]);

      const result = await getCategoryBreakdown({
        startDate: new Date("2024-01-01"),
        endDate: new Date("2024-01-31"),
        type: "expense",
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(2);
        expect(result.data[0].total).toBe(300000);
        expect(result.data[0].percentage).toBe(60);
        expect(result.data[1].total).toBe(200000);
        expect(result.data[1].percentage).toBe(40);
      }
    });

    it("should handle empty results", async () => {
      (prisma.transaction.groupBy as any).mockResolvedValue([]);

      const result = await getCategoryBreakdown({
        startDate: new Date("2024-01-01"),
        endDate: new Date("2024-01-31"),
        type: "expense",
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(0);
      }
    });
  });

  describe("getPeriodData", () => {
    it("should return daily period data", async () => {
      (prisma.$queryRaw as any).mockResolvedValue([
        {
          period: "2024-01-15",
          income: new Prisma.Decimal(500000),
          expense: new Prisma.Decimal(200000),
        },
        {
          period: "2024-01-16",
          income: new Prisma.Decimal(0),
          expense: new Prisma.Decimal(150000),
        },
      ]);

      const result = await getPeriodData({
        startDate: new Date("2024-01-15"),
        endDate: new Date("2024-01-16"),
        periodType: "daily",
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(2);
        expect(result.data[0].period).toBe("2024-01-15");
        expect(result.data[0].income).toBe(500000);
      }
    });

    it("should return weekly period data", async () => {
      (prisma.$queryRaw as any).mockResolvedValue([
        {
          period: "2024-W03",
          income: new Prisma.Decimal(2000000),
          expense: new Prisma.Decimal(800000),
        },
      ]);

      const result = await getPeriodData({
        startDate: new Date("2024-01-15"),
        endDate: new Date("2024-01-21"),
        periodType: "weekly",
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(1);
        expect(result.data[0].period).toContain("W03");
      }
    });

    it("should return monthly period data", async () => {
      (prisma.$queryRaw as any).mockResolvedValue([
        {
          period: "2024-01",
          income: new Prisma.Decimal(5000000),
          expense: new Prisma.Decimal(2500000),
        },
      ]);

      const result = await getPeriodData({
        startDate: new Date("2024-01-01"),
        endDate: new Date("2024-01-31"),
        periodType: "monthly",
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(1);
        expect(result.data[0].period).toBe("2024-01");
      }
    });
  });
});
