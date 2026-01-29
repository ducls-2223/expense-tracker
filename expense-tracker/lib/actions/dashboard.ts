"use server";

import { prisma } from "@/lib/db/prisma";
import { ActionResult } from "@/types";
import { Prisma, TransactionType } from "@prisma/client";

export interface DashboardSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

export interface CategoryBreakdownItem {
  categoryId: string;
  categoryName: string;
  total: number;
  percentage: number;
}

export interface PeriodDataItem {
  period: string;
  income: number;
  expense: number;
  balance: number;
}

interface DashboardParams {
  startDate: Date;
  endDate: Date;
}

interface CategoryBreakdownParams extends DashboardParams {
  type?: "income" | "expense";
}

interface PeriodDataParams extends DashboardParams {
  periodType: "daily" | "weekly" | "monthly";
}

/**
 * Get dashboard summary with total income, total expenses, and net balance for a date range
 *
 * Aggregates all transactions within the specified date range and calculates:
 * - Total income (sum of all income transactions)
 * - Total expenses (sum of all expense transactions)
 * - Balance (income - expenses)
 *
 * @param {DashboardParams} params - Object containing startDate and endDate
 * @returns {Promise<ActionResult<DashboardSummary>>} Dashboard summary or error
 *
 * @example
 * ```typescript
 * const result = await getDashboardSummary({
 *   startDate: startOfMonth(new Date()),
 *   endDate: endOfMonth(new Date())
 * });
 *
 * if (result.success) {
 *   console.log('Income:', result.data.totalIncome);
 *   console.log('Expenses:', result.data.totalExpense);
 *   console.log('Balance:', result.data.balance);
 * }
 * ```
 */
export async function getDashboardSummary(
  params: DashboardParams,
): Promise<ActionResult<DashboardSummary>> {
  try {
    const { startDate, endDate } = params;

    // Get total income
    const incomeResult = await prisma.transaction.aggregate({
      where: {
        type: TransactionType.income,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      _sum: {
        amount: true,
      },
    });

    // Get total expense
    const expenseResult = await prisma.transaction.aggregate({
      where: {
        type: TransactionType.expense,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      _sum: {
        amount: true,
      },
    });

    const totalIncome = incomeResult._sum.amount?.toNumber() || 0;
    const totalExpense = expenseResult._sum.amount?.toNumber() || 0;
    const balance = totalIncome - totalExpense;

    return {
      success: true,
      data: {
        totalIncome,
        totalExpense,
        balance,
      },
    };
  } catch (error) {
    console.error("Failed to get dashboard summary:", error);
    return {
      success: false,
      error: "Failed to get dashboard summary",
    };
  }
}

/**
 * Get category breakdown showing transaction totals grouped by category
 *
 * Aggregates transactions by category within the date range and calculates:
 * - Total amount per category
 * - Percentage of total for each category
 * - Sorted by total (descending)
 *
 * @param {CategoryBreakdownParams} params - Object with startDate, endDate, and optional type filter
 * @returns {Promise<ActionResult<CategoryBreakdownItem[]>>} Array of category breakdowns or error
 *
 * @example
 * ```typescript
 * // Get expense breakdown for current month
 * const result = await getCategoryBreakdown({
 *   startDate: startOfMonth(new Date()),
 *   endDate: endOfMonth(new Date()),
 *   type: 'expense'
 * });
 *
 * if (result.success) {
 *   result.data.forEach(item => {
 *     console.log(`${item.categoryName}: ${item.total} (${item.percentage}%)`);
 *   });
 * }
 * ```
 */
export async function getCategoryBreakdown(
  params: CategoryBreakdownParams,
): Promise<ActionResult<CategoryBreakdownItem[]>> {
  try {
    const { startDate, endDate, type } = params;

    const where: Prisma.TransactionWhereInput = {
      date: {
        gte: startDate,
        lte: endDate,
      },
    };

    if (type) {
      where.type =
        type === "income" ? TransactionType.income : TransactionType.expense;
    }

    // Group by category
    const categoryTotals = await prisma.transaction.groupBy({
      by: ["categoryId"],
      where,
      _sum: {
        amount: true,
      },
    });

    if (categoryTotals.length === 0) {
      return { success: true, data: [] };
    }

    // Get category details
    const categories = await prisma.transaction.findMany({
      where,
      select: {
        categoryId: true,
        category: {
          select: {
            id: true,
            name: true,
            type: true,
          },
        },
      },
      distinct: ["categoryId"],
    });

    const categoryMap = new Map(
      categories.map((t) => [t.categoryId, t.category]),
    );

    // Calculate total for percentage
    const grandTotal = categoryTotals.reduce(
      (sum, item) => sum + (item._sum.amount?.toNumber() || 0),
      0,
    );

    // Build result with percentages
    const breakdown: CategoryBreakdownItem[] = categoryTotals
      .map((item) => {
        const total = item._sum.amount?.toNumber() || 0;
        const category = categoryMap.get(item.categoryId);

        return {
          categoryId: item.categoryId,
          categoryName: category?.name || "Unknown",
          total,
          percentage:
            grandTotal > 0 ? Math.round((total / grandTotal) * 100) : 0,
        };
      })
      .sort((a, b) => b.total - a.total); // Sort by total descending

    return {
      success: true,
      data: breakdown,
    };
  } catch (error) {
    console.error("Failed to get category breakdown:", error);
    return {
      success: false,
      error: "Failed to get category breakdown",
    };
  }
}

/**
 * Get period data (daily, weekly, or monthly aggregation)
 */
export async function getPeriodData(
  params: PeriodDataParams,
): Promise<ActionResult<PeriodDataItem[]>> {
  try {
    const { startDate, endDate, periodType } = params;

    // Determine date_trunc format based on period type
    let truncFormat: string;
    switch (periodType) {
      case "daily":
        truncFormat = "day";
        break;
      case "weekly":
        truncFormat = "week";
        break;
      case "monthly":
        truncFormat = "month";
        break;
      default:
        truncFormat = "day";
    }

    // Raw SQL query for efficient grouping
    const results: any[] = await prisma.$queryRaw`
      SELECT 
        TO_CHAR(DATE_TRUNC(${truncFormat}, date), 'YYYY-MM-DD') as period,
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as expense
      FROM "Transaction"
      WHERE date >= ${startDate}
        AND date <= ${endDate}
      GROUP BY DATE_TRUNC(${truncFormat}, date)
      ORDER BY DATE_TRUNC(${truncFormat}, date)
    `;

    // Format results
    const periodData: PeriodDataItem[] = results.map((row) => {
      const income =
        typeof row.income === "object" && "toNumber" in row.income
          ? row.income.toNumber()
          : Number(row.income);
      const expense =
        typeof row.expense === "object" && "toNumber" in row.expense
          ? row.expense.toNumber()
          : Number(row.expense);

      // Format period string based on type
      let formattedPeriod = String(row.period);
      if (periodType === "weekly" && formattedPeriod) {
        const date = new Date(formattedPeriod);
        if (!isNaN(date.getTime())) {
          const year = date.getFullYear();
          const weekNum = getWeekNumber(date);
          formattedPeriod = `${year}-W${String(weekNum).padStart(2, "0")}`;
        }
      } else if (periodType === "monthly" && formattedPeriod) {
        formattedPeriod = formattedPeriod.substring(0, 7); // YYYY-MM
      }

      return {
        period: formattedPeriod,
        income,
        expense,
        balance: income - expense,
      };
    });

    return {
      success: true,
      data: periodData,
    };
  } catch (error) {
    console.error("Failed to get period data:", error);
    return {
      success: false,
      error: "Failed to get period data",
    };
  }
}

/**
 * Helper function to get ISO week number
 */
function getWeekNumber(date: Date): number {
  const d = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
  );
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}
