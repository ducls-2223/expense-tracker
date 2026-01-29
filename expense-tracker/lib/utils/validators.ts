import { z } from "zod";

// Transaction validation
export const transactionSchema = z.object({
  amount: z
    .number({ message: "Amount is required" })
    .positive("Amount must be greater than 0")
    .max(99999999.99, "Amount exceeds maximum allowed value"),
  date: z.date({ message: "Date is required" }),
  type: z.enum(["income", "expense"], {
    message: "Type is required",
  }),
  description: z
    .string()
    .max(255, "Description must be 255 characters or less")
    .optional(),
  categoryId: z
    .string({ message: "Category is required" })
    .uuid("Invalid category"),
});

export const transactionUpdateSchema = transactionSchema.extend({
  id: z.string().uuid(),
});

// Category validation
export const categorySchema = z.object({
  name: z
    .string({ message: "Category name is required" })
    .min(1, "Category name must not be empty")
    .max(50, "Category name must be 50 characters or less")
    .trim(),
  type: z.enum(["income", "expense"], {
    message: "Type is required",
  }),
});

export const categoryUpdateSchema = categorySchema.extend({
  id: z.string().uuid(),
});

// Filter validation
export const transactionFiltersSchema = z.object({
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  categoryId: z.string().uuid().optional(),
  type: z.enum(["income", "expense"]).optional(),
  searchTerm: z.string().max(100).optional(),
});

// CSV export validation
export const exportParamsSchema = z.object({
  format: z.literal("csv"),
  filters: transactionFiltersSchema.optional(),
});

// Validation helper types
export type TransactionInput = z.infer<typeof transactionSchema>;
export type TransactionUpdateInput = z.infer<typeof transactionUpdateSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type CategoryUpdateInput = z.infer<typeof categoryUpdateSchema>;
export type TransactionFiltersInput = z.infer<typeof transactionFiltersSchema>;
