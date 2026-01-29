import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import {
  createCategory,
  updateCategory,
  deleteCategory,
  getCategories,
  getCategoryById,
} from "@/lib/actions/categories";
import { prisma } from "@/lib/db/prisma";
import { TransactionType } from "@prisma/client";

// Mock Prisma
vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    category: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    transaction: {
      count: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

// Mock Next.js revalidatePath
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("Category Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("createCategory", () => {
    it("should create a new category successfully", async () => {
      const mockCategory = {
        id: "cat-1",
        name: "Food & Dining",
        type: TransactionType.expense,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (prisma.category.findFirst as any).mockResolvedValue(null);
      (prisma.category.create as any).mockResolvedValue(mockCategory);

      const result = await createCategory({
        name: "Food & Dining",
        type: "expense",
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe("Food & Dining");
        expect(result.data.type).toBe(TransactionType.expense);
      }
    });

    it("should reject duplicate category names (case-insensitive)", async () => {
      (prisma.category.findFirst as any).mockResolvedValue({
        id: "existing",
        name: "food & dining",
        type: TransactionType.expense,
      });

      const result = await createCategory({
        name: "Food & Dining",
        type: "expense",
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("already exists");
      }
    });

    it("should handle validation errors", async () => {
      const result = await createCategory({
        name: "",
        type: "expense",
      });

      expect(result.success).toBe(false);
    });
  });

  describe("updateCategory", () => {
    it("should update category successfully", async () => {
      const mockCategory = {
        id: "550e8400-e29b-41d4-a716-446655440001",
        name: "Updated Name",
        type: TransactionType.expense,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (prisma.category.findUnique as any).mockResolvedValue({
        id: "550e8400-e29b-41d4-a716-446655440001",
        name: "Old Name",
        type: TransactionType.expense,
      });
      (prisma.category.findFirst as any).mockResolvedValue(null);
      (prisma.category.update as any).mockResolvedValue(mockCategory);

      const result = await updateCategory({
        id: "550e8400-e29b-41d4-a716-446655440001",
        name: "Updated Name",
        type: "expense",
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe("Updated Name");
      }
    });

    it("should reject duplicate names when updating", async () => {
      (prisma.category.findUnique as any).mockResolvedValue({
        id: "550e8400-e29b-41d4-a716-446655440001",
        name: "Old Name",
      });
      (prisma.category.findFirst as any).mockResolvedValue({
        id: "550e8400-e29b-41d4-a716-446655440002",
        name: "Food",
      });

      const result = await updateCategory({
        id: "550e8400-e29b-41d4-a716-446655440001",
        name: "Food",
        type: "expense",
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("already exists");
      }
    });

    it("should return error if category not found", async () => {
      (prisma.category.findUnique as any).mockResolvedValue(null);

      const result = await updateCategory({
        id: "550e8400-e29b-41d4-a716-446655440001",
        name: "New Name",
        type: "expense",
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("not found");
      }
    });
  });

  describe("deleteCategory", () => {
    it("should delete category when no transactions exist", async () => {
      (prisma.transaction.count as any).mockResolvedValue(0);
      (prisma.category.delete as any).mockResolvedValue({
        id: "cat-1",
        name: "Food",
      });

      const result = await deleteCategory("cat-1");

      expect(result.success).toBe(true);
    });

    it("should reject delete when category has transactions", async () => {
      (prisma.transaction.count as any).mockResolvedValue(5);

      const result = await deleteCategory("cat-1");

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("5 transaction");
      }
    });

    it("should handle delete errors gracefully", async () => {
      (prisma.transaction.count as any).mockResolvedValue(0);
      (prisma.category.delete as any).mockRejectedValue(
        new Error("Database error"),
      );

      const result = await deleteCategory("cat-1");

      expect(result.success).toBe(false);
    });
  });

  describe("getCategories", () => {
    it("should return all categories grouped by type", async () => {
      const mockCategories = [
        {
          id: "cat-1",
          name: "Food",
          type: TransactionType.expense,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: "cat-2",
          name: "Salary",
          type: TransactionType.income,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      (prisma.category.findMany as any).mockResolvedValue(mockCategories);

      const result = await getCategories();

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(2);
      }
    });

    it("should return empty array when no categories", async () => {
      (prisma.category.findMany as any).mockResolvedValue([]);

      const result = await getCategories();

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(0);
      }
    });
  });

  describe("getCategoryById", () => {
    it("should return category with transaction count", async () => {
      const mockCategory = {
        id: "cat-1",
        name: "Food",
        type: TransactionType.expense,
        createdAt: new Date(),
        updatedAt: new Date(),
        _count: {
          transactions: 10,
        },
      };

      (prisma.category.findUnique as any).mockResolvedValue(mockCategory);

      const result = await getCategoryById("cat-1");

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe("Food");
        expect(result.data._count?.transactions).toBe(10);
      }
    });

    it("should return error when category not found", async () => {
      (prisma.category.findUnique as any).mockResolvedValue(null);

      const result = await getCategoryById("nonexistent");

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("not found");
      }
    });
  });
});
