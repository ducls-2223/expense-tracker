import { Category, Transaction, TransactionType } from "@prisma/client";

// Re-export Prisma types
export type { Category, Transaction, TransactionType };

// Extended types for forms and API
export type TransactionFormData = {
  amount: number;
  date: Date;
  type: TransactionType;
  description?: string;
  categoryId: string;
};

export type CategoryFormData = {
  name: string;
  type: TransactionType;
};

// Types for API responses
export type TransactionWithCategory = Transaction & {
  category: Category;
};

// Dashboard aggregation types
export type PeriodType = "daily" | "weekly" | "monthly";

export type DashboardSummary = {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  period: PeriodType;
  startDate: Date;
  endDate: Date;
};

export type CategoryBreakdown = {
  categoryId: string;
  categoryName: string;
  categoryType: TransactionType;
  total: number;
  transactionCount: number;
};

export type PeriodData = {
  period: string; // "2026-01-15" for daily, "2026-W03" for weekly, "2026-01" for monthly
  income: number;
  expense: number;
  net: number;
};

// Filter types
export type TransactionFilters = {
  startDate?: Date;
  endDate?: Date;
  categoryId?: string;
  type?: TransactionType;
  searchTerm?: string;
};
