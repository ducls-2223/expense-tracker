"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import {
  transactionSchema,
  transactionUpdateSchema,
  transactionFiltersSchema,
  type TransactionInput,
  type TransactionUpdateInput,
  type TransactionFiltersInput,
} from "@/lib/utils/validators";
import { TransactionWithCategory } from "@/lib/types";
import { Prisma } from "@prisma/client";
import { ActionResult } from "@/types";

/**
 * Serialize transaction data for client components
 * Converts Prisma Decimal to plain number to avoid serialization errors
 */
function serializeTransaction(transaction: any): TransactionWithCategory {
  return {
    ...transaction,
    amount: transaction.amount.toNumber(),
  };
}

/**
 * Create a new transaction in the database
 *
 * @param {TransactionInput} input - Transaction data including amount, date, type, categoryId, and optional description
 * @returns {Promise<ActionResult<TransactionWithCategory>>} Result object containing the created transaction with category details, or error
 *
 * @example
 * ```typescript
 * const result = await createTransaction({
 *   amount: 50.00,
 *   date: new Date(),
 *   type: 'expense',
 *   categoryId: 'cat-123',
 *   description: 'Grocery shopping'
 * });
 *
 * if (result.success) {
 *   console.log('Transaction created:', result.data);
 * } else {
 *   console.error('Error:', result.error);
 * }
 * ```
 */
export async function createTransaction(
  input: TransactionInput,
): Promise<ActionResult<TransactionWithCategory>> {
  try {
    // Validate input
    const validated = transactionSchema.safeParse(input);
    if (!validated.success) {
      return {
        success: false,
        error: validated.error.issues[0]?.message || "Validation failed",
      };
    }

    // Create transaction
    const transaction = await prisma.transaction.create({
      data: {
        amount: new Prisma.Decimal(validated.data.amount),
        date: validated.data.date,
        type: validated.data.type,
        description: validated.data.description,
        categoryId: validated.data.categoryId,
      },
      include: {
        category: true,
      },
    });

    revalidatePath("/transactions");
    revalidatePath("/dashboard");

    return {
      success: true,
      data: serializeTransaction(transaction),
    };
  } catch (error) {
    console.error("Error creating transaction:", error);
    return {
      success: false,
      error: "Failed to create transaction",
    };
  }
}

/**
 * Update an existing transaction by ID
 *
 * @param {TransactionUpdateInput} input - Transaction update data including id and fields to update
 * @returns {Promise<ActionResult<TransactionWithCategory>>} Result object containing updated transaction or error
 *
 * @example
 * ```typescript
 * const result = await updateTransaction({
 *   id: 'txn-123',
 *   amount: 75.50,
 *   description: 'Updated description'
 * });
 * ```
 */
export async function updateTransaction(
  input: TransactionUpdateInput,
): Promise<ActionResult<TransactionWithCategory>> {
  try {
    // Validate input
    const validated = transactionUpdateSchema.safeParse(input);
    if (!validated.success) {
      return {
        success: false,
        error: validated.error.issues[0]?.message || "Validation failed",
      };
    }

    // Update transaction
    const transaction = await prisma.transaction.update({
      where: { id: validated.data.id },
      data: {
        amount: new Prisma.Decimal(validated.data.amount),
        date: validated.data.date,
        type: validated.data.type,
        description: validated.data.description,
        categoryId: validated.data.categoryId,
      },
      include: {
        category: true,
      },
    });

    revalidatePath("/transactions");
    revalidatePath("/dashboard");

    return {
      success: true,
      data: serializeTransaction(transaction),
    };
  } catch (error) {
    console.error("Error updating transaction:", error);
    return {
      success: false,
      error: "Failed to update transaction",
    };
  }
}

/**
 * Delete a transaction
 */
export async function deleteTransaction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  try {
    // Validate ID is UUID
    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        id,
      )
    ) {
      return {
        success: false,
        error: "Invalid transaction ID",
      };
    }

    await prisma.transaction.delete({
      where: { id },
    });

    revalidatePath("/transactions");
    revalidatePath("/dashboard");

    return {
      success: true,
      data: { id },
    };
  } catch (error) {
    console.error("Error deleting transaction:", error);
    return {
      success: false,
      error: "Failed to delete transaction",
    };
  }
}

/**
 * Get transactions with optional filters and pagination
 */
export async function getTransactions(
  filters?: TransactionFiltersInput,
): Promise<
  ActionResult<{
    transactions: TransactionWithCategory[];
    total: number;
    page: number;
    pageSize: number;
  }>
> {
  try {
    // Validate filters if provided
    let startDate: Date | undefined;
    let endDate: Date | undefined;
    let categoryId: string | undefined;
    let type: "income" | "expense" | undefined;
    let searchTerm: string | undefined;

    if (filters) {
      const validated = transactionFiltersSchema.safeParse(filters);
      if (!validated.success) {
        return {
          success: false,
          error: validated.error.issues[0]?.message || "Validation failed",
        };
      }
      ({ startDate, endDate, categoryId, type, searchTerm } = validated.data);
    }

    // Build where clause
    const where: Prisma.TransactionWhereInput = {
      ...(startDate && endDate
        ? {
            date: {
              gte: startDate,
              lte: endDate,
            },
          }
        : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(type ? { type } : {}),
      ...(searchTerm
        ? {
            description: {
              contains: searchTerm,
              mode: "insensitive" as Prisma.QueryMode,
            },
          }
        : {}),
    };

    // Get total count
    const total = await prisma.transaction.count({ where });

    // Get transactions
    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        category: true,
      },
      orderBy: {
        date: "desc",
      },
      take: 100, // Default page size
    });

    return {
      success: true,
      data: {
        transactions: transactions.map(serializeTransaction),
        total,
        page: 1,
        pageSize: 100,
      },
    };
  } catch (error) {
    console.error("Error getting transactions:", error);
    return {
      success: false,
      error: "Failed to get transactions",
    };
  }
}

/**
 * Get a single transaction by ID
 */
export async function getTransactionById(
  id: string,
): Promise<ActionResult<TransactionWithCategory>> {
  try {
    // Validate ID is UUID
    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        id,
      )
    ) {
      return {
        success: false,
        error: "Invalid transaction ID",
      };
    }

    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });

    if (!transaction) {
      return {
        success: false,
        error: "Transaction not found",
      };
    }

    return {
      success: true,
      data: serializeTransaction(transaction),
    };
  } catch (error) {
    console.error("Error getting transaction:", error);
    return {
      success: false,
      error: "Failed to get transaction",
    };
  }
}
