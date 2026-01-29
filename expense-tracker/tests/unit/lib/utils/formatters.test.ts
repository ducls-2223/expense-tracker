import { describe, it, expect } from "vitest";
import { formatCurrency, formatDate } from "@/lib/utils/formatters";

describe("formatCurrency", () => {
  it("should format positive numbers with currency symbol (VND default)", () => {
    expect(formatCurrency(1000)).toBe("1.000 ₫");
    expect(formatCurrency(1234.56)).toBe("1.235 ₫");
  });

  it("should format zero correctly", () => {
    expect(formatCurrency(0)).toBe("0 ₫");
  });

  it("should format negative numbers", () => {
    expect(formatCurrency(-500)).toBe("-500 ₫");
  });

  it("should handle very large numbers", () => {
    expect(formatCurrency(1000000)).toBe("1.000.000 ₫");
  });

  it("should round to nearest integer for VND", () => {
    expect(formatCurrency(1234.789)).toBe("1.235 ₫");
    expect(formatCurrency(1234.123)).toBe("1.234 ₫");
  });

  it("should handle different locales", () => {
    expect(formatCurrency(1000, "en-US", "USD")).toBe("$1,000.00");
    expect(formatCurrency(1000, "en-GB", "GBP")).toBe("£1,000.00");
  });
});

describe("formatDate", () => {
  it("should format date with default format (dd/MM/yyyy)", () => {
    const date = new Date(2026, 0, 29); // Jan 29, 2026
    expect(formatDate(date)).toBe("29/01/2026");
  });

  it("should format date with custom format", () => {
    const date = new Date(2026, 0, 29, 15, 30); // Jan 29, 2026 3:30 PM
    expect(formatDate(date, "dd MMM yyyy")).toBe("29 Jan 2026");
    expect(formatDate(date, "yyyy-MM-dd")).toBe("2026-01-29");
    expect(formatDate(date, "HH:mm")).toBe("15:30");
  });

  it("should format date with time", () => {
    const date = new Date(2026, 0, 29, 15, 30);
    expect(formatDate(date, "dd/MM/yyyy HH:mm")).toBe("29/01/2026 15:30");
  });

  it("should handle edge cases", () => {
    const date = new Date(2026, 0, 1); // Jan 1, 2026
    expect(formatDate(date)).toBe("01/01/2026");
  });
});
