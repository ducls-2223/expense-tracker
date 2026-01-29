import {
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
} from "date-fns";
import { PeriodType } from "@/lib/types";

export type DateRange = {
  startDate: Date;
  endDate: Date;
};

/**
 * Get date range for a given day
 * @param date - The reference date
 * @returns Start and end of the day
 */
export function getDailyRange(date: Date): DateRange {
  return {
    startDate: startOfDay(date),
    endDate: endOfDay(date),
  };
}

/**
 * Get date range for a given week (Monday to Sunday)
 * @param date - The reference date
 * @returns Start (Monday) and end (Sunday) of the week
 */
export function getWeeklyRange(date: Date): DateRange {
  return {
    startDate: startOfWeek(date, { weekStartsOn: 1 }), // Monday
    endDate: endOfWeek(date, { weekStartsOn: 1 }), // Sunday
  };
}

/**
 * Get date range for a given month
 * @param date - The reference date
 * @returns Start and end of the month
 */
export function getMonthlyRange(date: Date): DateRange {
  return {
    startDate: startOfMonth(date),
    endDate: endOfMonth(date),
  };
}

/**
 * Get date range based on period type
 * @param date - The reference date
 * @param period - The period type (daily, weekly, monthly)
 * @returns Date range for the specified period
 */
export function getDateRange(date: Date, period: PeriodType): DateRange {
  switch (period) {
    case "daily":
      return getDailyRange(date);
    case "weekly":
      return getWeeklyRange(date);
    case "monthly":
      return getMonthlyRange(date);
    default:
      return getDailyRange(date);
  }
}
