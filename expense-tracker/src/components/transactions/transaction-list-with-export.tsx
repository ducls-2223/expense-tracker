"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { TransactionList } from "@/src/components/transactions/transaction-list";
import type { TransactionType, Prisma } from "@prisma/client";
import type { Category } from "@/lib/types";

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

interface TransactionListWithExportProps {
  transactions: Transaction[];
  pagination?: PaginationInfo;
}

export function TransactionListWithExport({
  transactions,
  pagination,
}: TransactionListWithExportProps) {
  const [isExporting, setIsExporting] = useState(false);
  const searchParams = useSearchParams();

  const handleExport = async () => {
    setIsExporting(true);

    try {
      // Build query string from current filters
      const params = new URLSearchParams();
      const type = searchParams.get("type");
      const categoryId = searchParams.get("categoryId");
      const startDate = searchParams.get("startDate");
      const endDate = searchParams.get("endDate");
      const search = searchParams.get("search");

      if (type && type !== "all") params.set("type", type);
      if (categoryId && categoryId !== "all")
        params.set("categoryId", categoryId);
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);
      if (search) params.set("search", search);

      // Call API to export
      const url = `/api/transactions/export?${params.toString()}`;
      const response = await fetch(url);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to export transactions");
      }

      // Download file
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;

      // Extract filename from Content-Disposition header
      const contentDisposition = response.headers.get("content-disposition");
      const filenameMatch = contentDisposition?.match(/filename="?(.+)"?/);
      const filename = filenameMatch
        ? filenameMatch[1]
        : `transactions_${new Date().toISOString().split("T")[0]}.csv`;

      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);

      toast.success("Transactions exported successfully!");
    } catch (error) {
      console.error("Export error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to export transactions",
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <TransactionList
      transactions={transactions}
      pagination={pagination}
      onExport={handleExport}
      isExporting={isExporting}
    />
  );
}
