"use client";

import { memo } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Progress } from "@/src/components/ui/progress";
import { formatCurrency } from "@/lib/utils/format";

interface CategoryBreakdownItem {
  categoryId: string;
  categoryName: string;
  total: number;
  percentage: number;
}

interface CategoryBreakdownProps {
  data: CategoryBreakdownItem[];
  title?: string;
}

export const CategoryBreakdown = memo(function CategoryBreakdown({
  data,
  title = "Category Breakdown",
}: CategoryBreakdownProps) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            No data available for the selected period
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {data.map((item) => (
            <div key={item.categoryId} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{item.categoryName}</span>
                <span className="text-muted-foreground">
                  {formatCurrency(item.total)} ({item.percentage}%)
                </span>
              </div>
              <Progress value={item.percentage} className="h-2" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
});
