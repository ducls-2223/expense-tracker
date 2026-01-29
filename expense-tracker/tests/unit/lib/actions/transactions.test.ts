import { describe, it, expect, beforeEach, vi } from "vitest";
import { TransactionType } from "@prisma/client";
import { Prisma } from "@prisma/client";

// Mock next/cache BEFORE importing actions
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

// Mock Prisma - use factory function
vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    transaction: {
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
    },
  },
}));

import {
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getTransactions,
  getTransactionById,
} from "@/lib/actions/transactions";

// Import the mocked prisma to access mock functions
import { prisma } from "@/lib/db/prisma";

const mockCreate = prisma.transaction.create as ReturnType<typeof vi.fn>;
const mockUpdate = prisma.transaction.update as ReturnType<typeof vi.fn>;
const mockDelete = prisma.transaction.delete as ReturnType<typeof vi.fn>;
const mockFindMany = prisma.transaction.findMany as ReturnType<typeof vi.fn>;
const mockFindUnique = prisma.transaction.findUnique as ReturnType<
  typeof vi.fn
>;
const mockCount = prisma.transaction.count as ReturnType<typeof vi.fn>;

describe("createTransaction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should create a transaction with valid data", async () => {
    const mockTransaction = {
      id: "123e4567-e89b-12d3-a456-426614174000",
      amount: new Prisma.Decimal(50000),
      date: new Date("2026-01-29"),
      type: TransactionType.expense,
      description: "Lunch",
      categoryId: "123e4567-e89b-12d3-a456-426614174001",
      createdAt: new Date(),
      updatedAt: new Date(),
      category: {
        id: "123e4567-e89b-12d3-a456-426614174001",
        name: "Food",
        type: TransactionType.expense,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    };

    mockCreate.mockResolvedValue(mockTransaction);

    const input = {
      amount: 50000,
      date: new Date("2026-01-29"),
      type: "expense" as const,
      description: "Lunch",
      categoryId: "123e4567-e89b-12d3-a456-426614174001",
    };

    const result = await createTransaction(input);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBeDefined();
    }
    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        amount: expect.any(Prisma.Decimal),
        date: input.date,
        type: input.type,
        description: input.description,
        categoryId: input.categoryId,
      },
      include: {
        category: true,
      },
    });
  });

  it("should reject negative amount", async () => {
    const input = {
      amount: -100,
      date: new Date("2026-01-29"),
      type: "expense" as const,
      categoryId: "123e4567-e89b-12d3-a456-426614174001",
    };

    const result = await createTransaction(input);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toContain("Amount must be greater than 0");
    }
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("should reject invalid category ID", async () => {
    const input = {
      amount: 50000,
      date: new Date("2026-01-29"),
      type: "expense" as const,
      categoryId: "invalid-id",
    };

    const result = await createTransaction(input);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toContain("Invalid category");
    }
    expect(mockCreate).not.toHaveBeenCalled();
  });
});

describe("updateTransaction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should update a transaction with valid data", async () => {
    const mockTransaction = {
      id: "123e4567-e89b-12d3-a456-426614174000",
      amount: new Prisma.Decimal(60000),
      date: new Date("2026-01-29"),
      type: TransactionType.expense,
      description: "Updated lunch",
      categoryId: "123e4567-e89b-12d3-a456-426614174001",
      createdAt: new Date(),
      updatedAt: new Date(),
      category: {
        id: "123e4567-e89b-12d3-a456-426614174001",
        name: "Food",
        type: TransactionType.expense,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    };

    mockUpdate.mockResolvedValue(mockTransaction);

    const input = {
      id: "123e4567-e89b-12d3-a456-426614174000",
      amount: 60000,
      date: new Date("2026-01-29"),
      type: "expense" as const,
      description: "Updated lunch",
      categoryId: "123e4567-e89b-12d3-a456-426614174001",
    };

    const result = await updateTransaction(input);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBeDefined();
    }
    expect(mockUpdate).toHaveBeenCalled();
  });

  it("should reject invalid transaction ID", async () => {
    const input = {
      id: "invalid-id",
      amount: 60000,
      date: new Date("2026-01-29"),
      type: "expense" as const,
      categoryId: "123e4567-e89b-12d3-a456-426614174001",
    };

    const result = await updateTransaction(input);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toContain("Invalid");
    }
    expect(mockUpdate).not.toHaveBeenCalled();
  });
});

describe("deleteTransaction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should delete a transaction by ID", async () => {
    mockDelete.mockResolvedValue({ id: "txn-123" });

    const result = await deleteTransaction(
      "123e4567-e89b-12d3-a456-426614174000",
    );

    expect(result.success).toBe(true);
    expect(mockDelete).toHaveBeenCalled();
  });

  it("should reject invalid transaction ID", async () => {
    const result = await deleteTransaction("invalid-id");

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toContain("Invalid transaction ID");
    }
    expect(mockDelete).not.toHaveBeenCalled();
  });
});

describe("getTransactions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return paginated transactions", async () => {
    const mockTransactions = [
      {
        id: "txn-1",
        amount: new Prisma.Decimal(50000),
        date: new Date("2026-01-29"),
        type: TransactionType.expense,
        description: "Lunch",
        categoryId: "cat-123",
        createdAt: new Date(),
        updatedAt: new Date(),
        category: {
          id: "cat-123",
          name: "Food",
          type: TransactionType.expense,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
    ];

    mockFindMany.mockResolvedValue(mockTransactions);
    mockCount.mockResolvedValue(1);

    const result = await getTransactions();

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBeDefined();
      expect(Array.isArray(result.data.transactions)).toBe(true);
    }
    expect(mockFindMany).toHaveBeenCalled();
    expect(mockCount).toHaveBeenCalled();
  });

  it("should filter by date range", async () => {
    mockFindMany.mockResolvedValue([]);
    mockCount.mockResolvedValue(0);

    const result = await getTransactions({
      startDate: new Date("2026-01-01"),
      endDate: new Date("2026-01-31"),
    });

    expect(result.success).toBe(true);
    expect(mockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          date: expect.objectContaining({
            gte: expect.any(Date),
            lte: expect.any(Date),
          }),
        }),
      }),
    );
  });

  it("should filter by type", async () => {
    mockFindMany.mockResolvedValue([]);
    mockCount.mockResolvedValue(0);

    const result = await getTransactions({ type: "income" });

    expect(result.success).toBe(true);
    expect(mockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          type: "income",
        }),
      }),
    );
  });
});

describe("getTransactionById", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return a transaction by ID", async () => {
    const mockTransaction = {
      id: "txn-123",
      amount: new Prisma.Decimal(50000),
      date: new Date("2026-01-29"),
      type: TransactionType.expense,
      description: "Lunch",
      categoryId: "cat-123",
      createdAt: new Date(),
      updatedAt: new Date(),
      category: {
        id: "cat-123",
        name: "Food",
        type: TransactionType.expense,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    };

    mockFindUnique.mockResolvedValue(mockTransaction);

    const result = await getTransactionById(
      "123e4567-e89b-12d3-a456-426614174000",
    );

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBeDefined();
    }
    expect(mockFindUnique).toHaveBeenCalled();
  });

  it("should return error for non-existent ID", async () => {
    mockFindUnique.mockResolvedValue(null);

    const result = await getTransactionById(
      "123e4567-e89b-12d3-a456-426614174000",
    );

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toContain("not found");
    }
  });
});
