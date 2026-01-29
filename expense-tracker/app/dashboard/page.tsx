"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { DashboardSummary } from "@/src/components/dashboard/dashboard-summary";
import { CategoryBreakdown } from "@/src/components/dashboard/category-breakdown";
import {
  PeriodSelector,
  PeriodType,
} from "@/src/components/dashboard/period-selector";
import {
  getDashboardSummary,
  getCategoryBreakdown,
} from "@/lib/actions/dashboard";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  startOfDay,
  endOfDay,
} from "date-fns";

export default function DashboardPage() {
  const [period, setPeriod] = useState<PeriodType>("monthly");
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
  });
  const [incomeBreakdown, setIncomeBreakdown] = useState<any[]>([]);
  const [expenseBreakdown, setExpenseBreakdown] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Memoize date range calculation
  const dateRange = useMemo(() => {
    const now = new Date();
    let startDate: Date;
    let endDate: Date;

    switch (period) {
      case "daily":
        startDate = startOfDay(now);
        endDate = endOfDay(now);
        break;
      case "weekly":
        startDate = startOfWeek(now);
        endDate = endOfWeek(now);
        break;
      case "monthly":
        startDate = startOfMonth(now);
        endDate = endOfMonth(now);
        break;
    }

    return { startDate, endDate };
  }, [period]);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);

      const { startDate, endDate } = dateRange;

      // Fetch dashboard data
      const [summaryResult, incomeResult, expenseResult] = await Promise.all([
        getDashboardSummary({ startDate, endDate }),
        getCategoryBreakdown({ startDate, endDate, type: "income" }),
        getCategoryBreakdown({ startDate, endDate, type: "expense" }),
      ]);

      if (summaryResult.success) {
        setSummary(summaryResult.data);
      }

      if (incomeResult.success) {
        setIncomeBreakdown(incomeResult.data);
      }

      if (expenseResult.success) {
        setExpenseBreakdown(expenseResult.data);
      }

      setIsLoading(false);
    };

    fetchData();
  }, [dateRange]);

  // Memoize period change handler
  const handlePeriodChange = useCallback((newPeriod: PeriodType) => {
    setPeriod(newPeriod);
  }, []);

  return (
    <div className="container mx-auto py-8 px-4 max-w-7xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Overview of your financial activity
          </p>
        </div>
        <PeriodSelector value={period} onChange={handlePeriodChange} />
      </div>

      <div className="space-y-6">
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardHeader className="animate-pulse">
                  <div className="h-4 bg-muted rounded w-1/2" />
                </CardHeader>
                <CardContent className="animate-pulse">
                  <div className="h-8 bg-muted rounded w-3/4" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <DashboardSummary
            totalIncome={summary.totalIncome}
            totalExpense={summary.totalExpense}
            balance={summary.balance}
          />
        )}

        <div className="grid gap-6 md:grid-cols-2">
          {isLoading ? (
            <>
              <Card>
                <CardHeader className="animate-pulse">
                  <div className="h-6 bg-muted rounded w-1/3" />
                </CardHeader>
                <CardContent className="animate-pulse space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="space-y-2">
                      <div className="h-4 bg-muted rounded" />
                      <div className="h-2 bg-muted rounded" />
                    </div>
                  ))}
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="animate-pulse">
                  <div className="h-6 bg-muted rounded w-1/3" />
                </CardHeader>
                <CardContent className="animate-pulse space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="space-y-2">
                      <div className="h-4 bg-muted rounded" />
                      <div className="h-2 bg-muted rounded" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </>
          ) : (
            <>
              <CategoryBreakdown
                data={incomeBreakdown}
                title="Income by Category"
              />
              <CategoryBreakdown
                data={expenseBreakdown}
                title="Expenses by Category"
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
