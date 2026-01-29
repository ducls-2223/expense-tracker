import { TransactionWithCategory } from "@/lib/types";
import { formatDate } from "./formatters";

/**
 * Escape a CSV field value to prevent injection and ensure proper formatting
 *
 * Rules:
 * - Wraps field in quotes if it contains comma, quote, newline, or carriage return
 * - Doubles any quotes inside the field (CSV escaping standard)
 * - Returns empty string for null/undefined values
 *
 * @param {string | number | null | undefined} value - Value to escape
 * @returns {string} Escaped CSV field value
 *
 * @example
 * ```typescript
 * escapeCSVField('Hello, World')  // "\"Hello, World\""
 * escapeCSVField('She said "Hi"') // "\"She said \"\"Hi\"\"\""
 * escapeCSVField(null)            // ""
 * ```
 */
function escapeCSVField(value: string | number | null | undefined): string {
  if (value === null || value === undefined) {
    return "";
  }

  const stringValue = String(value);

  // Check if field needs escaping
  if (
    stringValue.includes(",") ||
    stringValue.includes('"') ||
    stringValue.includes("\n") ||
    stringValue.includes("\r")
  ) {
    // Escape quotes by doubling them, then wrap in quotes
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
}

/**
 * Generate CSV file content from an array of transactions
 *
 * Features:
 * - Adds UTF-8 BOM (Byte Order Mark) for Excel compatibility
 * - Properly escapes fields containing commas, quotes, or newlines
 * - Formats dates in readable format (MMM dd, yyyy)
 * - Includes headers: Date, Type, Category, Amount, Description
 *
 * @param {TransactionWithCategory[]} transactions - Array of transactions with category information
 * @returns {string} CSV content with BOM prefix, ready for download
 *
 * @example
 * ```typescript
 * const transactions = [
 *   {
 *     date: new Date('2024-01-15'),
 *     type: 'expense',
 *     category: { name: 'Groceries' },
 *     amount: 50.00,
 *     description: 'Weekly shopping'
 *   }
 * ];
 *
 * const csv = generateCSV(transactions);
 * // Returns: "\uFEFFDate,Type,Category,Amount,Description\nJan 15, 2024,expense,Groceries,50.00,Weekly shopping"
 * ```
 */
export function generateCSV(transactions: TransactionWithCategory[]): string {
  // Add BOM for Excel UTF-8 recognition
  const BOM = "\uFEFF";

  // CSV Headers
  const headers = ["Date", "Type", "Category", "Amount", "Description"];
  const headerRow = headers.join(",");

  // CSV Rows
  const rows = transactions.map((transaction) => {
    // Handle Decimal, number, and string types for testing flexibility
    const amount =
      typeof transaction.amount === "number"
        ? transaction.amount
        : typeof transaction.amount === "string"
          ? transaction.amount
          : transaction.amount.toNumber();

    const fields = [
      escapeCSVField(formatDate(transaction.date)),
      escapeCSVField(transaction.type),
      escapeCSVField(transaction.category.name),
      escapeCSVField(amount),
      escapeCSVField(transaction.description),
    ];

    return fields.join(",");
  });

  // Combine header and rows
  return BOM + [headerRow, ...rows].join("\n");
}
