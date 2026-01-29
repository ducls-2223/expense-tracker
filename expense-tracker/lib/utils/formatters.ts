import { format } from "date-fns";

/**
 * Format a number as currency
 * @param amount - The amount to format
 * @param locale - The locale to use (default: vi-VN for Vietnamese)
 * @param currency - The currency code (default: VND)
 * @returns Formatted currency string
 */
export function formatCurrency(
  amount: number,
  locale: string = "vi-VN",
  currency: string = "VND",
): string {
  const formatted = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currency,
    minimumFractionDigits: currency === "VND" ? 0 : 2,
    maximumFractionDigits: currency === "VND" ? 0 : 2,
  }).format(amount);

  // Normalize spaces for consistent testing
  return formatted.replace(/\s/g, " ");
}

/**
 * Format a date using date-fns
 * @param date - The date to format
 * @param formatString - The format string (default: dd/MM/yyyy)
 * @returns Formatted date string
 */
export function formatDate(
  date: Date,
  formatString: string = "dd/MM/yyyy",
): string {
  return format(date, formatString);
}
