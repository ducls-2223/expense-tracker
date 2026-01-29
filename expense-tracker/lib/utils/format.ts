/**
 * Format a number as Vietnamese currency (VND)
 */
/**
 * Format a number as currency with locale support
 *
 * @param {number} amount - The amount to format
 * @param {string} [currency='USD'] - Currency code (default: USD)
 * @param {string} [locale='en-US'] - Locale for formatting (default: en-US)
 * @returns {string} Formatted currency string
 *
 * @example
 * ```typescript
 * formatCurrency(1234.56) // "$1,234.56"
 * formatCurrency(1234.56, 'EUR', 'de-DE') // "1.234,56 €"
 * ```
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format a number with thousand separators
 */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("vi-VN").format(value);
}
