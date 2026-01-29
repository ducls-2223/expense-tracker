import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getTransactions } from "@/lib/actions/transactions";
import { getCategories } from "@/lib/actions/categories";
import { TransactionList } from "@/src/components/transactions/transaction-list";
import { TransactionListWithExport } from "@/src/components/transactions/transaction-list-with-export";
import { TransactionFilters } from "@/src/components/transactions/transaction-filters";
import { Button } from "@/src/components/ui/button";
import { Card } from "@/src/components/ui/card";

interface TransactionsPageProps {
  searchParams: Promise<{
    type?: string;
    categoryId?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
    page?: string;
  }>;
}

export default async function TransactionsPage({
  searchParams,
}: TransactionsPageProps) {
  const params = await searchParams;

  // Fetch categories for filter
  const categoriesResult = await getCategories();
  const categories = categoriesResult.success ? categoriesResult.data : [];

  // Build filters from search params
  const filters: any = {};
  if (params.type && params.type !== "all") {
    filters.type = params.type as "income" | "expense";
  }
  if (params.categoryId && params.categoryId !== "all") {
    filters.categoryId = params.categoryId;
  }
  if (params.startDate) {
    filters.startDate = new Date(params.startDate);
  }
  if (params.endDate) {
    filters.endDate = new Date(params.endDate);
  }
  if (params.search) {
    filters.searchTerm = params.search;
  }

  const result = await getTransactions(filters);

  if (!result.success) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Card className="p-8 text-center">
          <p className="text-lg font-medium text-destructive">
            Error loading transactions
          </p>
          <p className="text-sm text-muted-foreground mt-2">{result.error}</p>
        </Card>
      </div>
    );
  }

  const {
    transactions,
    total,
    page: currentPage,
    pageSize,
  } = result.data || {
    transactions: [],
    total: 0,
    page: 1,
    pageSize: 10,
  };

  const totalPages = Math.ceil(total / pageSize);
  const pagination =
    total > 0 ? { currentPage, totalPages, totalItems: total } : undefined;

  return (
    <div className="container mx-auto py-8 px-4 max-w-7xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
          <p className="text-muted-foreground mt-1">
            Manage your income and expenses
          </p>
        </div>
        <Link href="/transactions/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Transaction
          </Button>
        </Link>
      </div>

      <div className="space-y-6">
        <TransactionFilters categories={categories} />

        <Suspense
          fallback={<TransactionList transactions={[]} isLoading={true} />}
        >
          <TransactionListWithExport
            transactions={transactions}
            pagination={pagination}
          />
        </Suspense>
      </div>
    </div>
  );
}
