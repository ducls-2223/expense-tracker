"use client";

import { memo } from "react";
import { TransactionType, Prisma } from "@prisma/client";
import { FileText, Download, Loader2 } from "lucide-react";
import { Category } from "@/lib/types";
import { TransactionItem } from "./transaction-item";
import { Card } from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";

interface Transaction {
  id: string;
  amount: Prisma.Decimal;
  date: Date;
  type: TransactionType;
  description: string | null;
  categoryId: string;
  createdAt: Date;
  updatedAt: Date;
  category: Category;
}

interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalItems: number;
}

interface TransactionListProps {
  transactions: Transaction[];
  isLoading?: boolean;
  pagination?: PaginationInfo;
  onExport?: () => void;
  isExporting?: boolean;
}

export const TransactionList = memo(function TransactionList({
  transactions,
  isLoading = false,
  pagination,
  onExport,
  isExporting = false,
}: TransactionListProps) {
  // Loading state with skeleton
  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Card key={i} className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-muted animate-pulse rounded w-3/4" />
                <div className="h-3 bg-muted animate-pulse rounded w-1/2" />
              </div>
              <div className="h-6 bg-muted animate-pulse rounded w-20 ml-4" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  // Empty state with icon
  if (transactions.length === 0) {
    return (
      <Card className="p-12">
        <div className="text-center">
          <FileText className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
          <p className="text-lg font-medium text-muted-foreground">
            No transactions found
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Start by creating your first transaction
          </p>
        </div>
      </Card>
    );
  }

  // Transaction list
  return (
    <div className="space-y-4">
      {/* Export button */}
      {onExport && (
        <div className="flex justify-end">
          <Button
            onClick={onExport}
            disabled={isExporting}
            variant="outline"
            size="sm"
          >
            {isExporting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Export CSV
              </>
            )}
          </Button>
        </div>
      )}

      <div className="space-y-3">
        {transactions.map((transaction) => (
          <TransactionItem key={transaction.id} transaction={transaction} />
        ))}
      </div>

      {pagination && (
        <div className="flex items-center justify-center pt-6 border-t">
          <p className="text-sm text-muted-foreground">
            Page {pagination.currentPage} of {pagination.totalPages} (
            {pagination.totalItems} total)
          </p>
        </div>
      )}
    </div>
  );
});
