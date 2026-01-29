import { describe, it, expect } from "vitest";
import {
  getDateRange,
  getDailyRange,
  getWeeklyRange,
  getMonthlyRange,
} from "@/lib/utils/date-helpers";

describe("getDailyRange", () => {
  it("should return start and end of given day", () => {
    const date = new Date(2026, 0, 29, 15, 30); // Jan 29, 2026 3:30 PM
    const { startDate, endDate } = getDailyRange(date);

    expect(startDate.getFullYear()).toBe(2026);
    expect(startDate.getMonth()).toBe(0); // January
    expect(startDate.getDate()).toBe(29);
    expect(startDate.getHours()).toBe(0);
    expect(startDate.getMinutes()).toBe(0);
    expect(startDate.getSeconds()).toBe(0);

    expect(endDate.getFullYear()).toBe(2026);
    expect(endDate.getMonth()).toBe(0);
    expect(endDate.getDate()).toBe(29);
    expect(endDate.getHours()).toBe(23);
    expect(endDate.getMinutes()).toBe(59);
    expect(endDate.getSeconds()).toBe(59);
  });
});

describe("getWeeklyRange", () => {
  it("should return start (Monday) and end (Sunday) of week", () => {
    const date = new Date(2026, 0, 29); // Thursday, Jan 29, 2026
    const { startDate, endDate } = getWeeklyRange(date);

    // Week should start on Monday, Jan 26
    expect(startDate.getDate()).toBe(26);
    expect(startDate.getDay()).toBe(1); // Monday

    // Week should end on Sunday, Feb 1
    expect(endDate.getDate()).toBe(1);
    expect(endDate.getDay()).toBe(0); // Sunday
  });
});

describe("getMonthlyRange", () => {
  it("should return start and end of month", () => {
    const date = new Date(2026, 0, 29); // Jan 29, 2026
    const { startDate, endDate } = getMonthlyRange(date);

    expect(startDate.getDate()).toBe(1); // Jan 1
    expect(startDate.getMonth()).toBe(0); // January

    expect(endDate.getDate()).toBe(31); // Jan 31
    expect(endDate.getMonth()).toBe(0); // January
  });

  it("should handle February correctly", () => {
    const date = new Date(2026, 1, 15); // Feb 15, 2026
    const { startDate, endDate } = getMonthlyRange(date);

    expect(startDate.getDate()).toBe(1); // Feb 1
    expect(endDate.getDate()).toBe(28); // Feb 28, 2026 (not leap year)
  });
});

describe("getDateRange", () => {
  it("should return daily range when period is 'daily'", () => {
    const date = new Date(2026, 0, 29);
    const result = getDateRange(date, "daily");
    const daily = getDailyRange(date);

    expect(result.startDate).toEqual(daily.startDate);
    expect(result.endDate).toEqual(daily.endDate);
  });

  it("should return weekly range when period is 'weekly'", () => {
    const date = new Date(2026, 0, 29);
    const result = getDateRange(date, "weekly");
    const weekly = getWeeklyRange(date);

    expect(result.startDate).toEqual(weekly.startDate);
    expect(result.endDate).toEqual(weekly.endDate);
  });

  it("should return monthly range when period is 'monthly'", () => {
    const date = new Date(2026, 0, 29);
    const result = getDateRange(date, "monthly");
    const monthly = getMonthlyRange(date);

    expect(result.startDate).toEqual(monthly.startDate);
    expect(result.endDate).toEqual(monthly.endDate);
  });
});
