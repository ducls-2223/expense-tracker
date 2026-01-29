import { TransactionType } from "@prisma/client";
import { Badge } from "@/src/components/ui/badge";
import { TrendingUp, TrendingDown } from "lucide-react";

interface CategoryBadgeProps {
  name: string;
  type: TransactionType;
  transactionCount?: number;
}

export function CategoryBadge({
  name,
  type,
  transactionCount,
}: CategoryBadgeProps) {
  const isIncome = type === TransactionType.income;

  return (
    <div className="flex items-center gap-2">
      <Badge
        variant={isIncome ? "default" : "destructive"}
        className="flex items-center gap-1"
      >
        {isIncome ? (
          <TrendingUp className="h-3 w-3" />
        ) : (
          <TrendingDown className="h-3 w-3" />
        )}
        {name}
      </Badge>
      {transactionCount !== undefined && (
        <span className="text-sm text-muted-foreground">
          ({transactionCount}{" "}
          {transactionCount === 1 ? "transaction" : "transactions"})
        </span>
      )}
    </div>
  );
}
