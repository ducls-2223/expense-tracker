import { notFound } from "next/navigation";
import { getTransactionById } from "@/lib/actions/transactions";
import { getCategories } from "@/lib/actions/categories";
import { TransactionForm } from "@/src/components/transactions/transaction-form";
import { Card } from "@/src/components/ui/card";
import { Breadcrumb } from "@/src/components/breadcrumb";

interface EditTransactionPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditTransactionPage({
  params,
}: EditTransactionPageProps) {
  const { id } = await params;

  // Fetch transaction and categories in parallel
  const [transactionResult, categoriesResult] = await Promise.all([
    getTransactionById(id),
    getCategories(),
  ]);

  // Handle transaction not found
  if (!transactionResult.success || !transactionResult.data) {
    notFound();
  }

  // Handle categories error
  if (!categoriesResult.success || !categoriesResult.data) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-2xl">
        <Card className="p-8 text-center">
          <p className="text-lg font-medium text-destructive">
            Error loading categories
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            {!categoriesResult.success
              ? categoriesResult.error
              : "Unable to load categories"}
          </p>
        </Card>
      </div>
    );
  }

  const transaction = transactionResult.data;

  // Prepare initial data for form
  const initialData = {
    id: transaction.id,
    amount: Number(transaction.amount),
    date: new Date(transaction.date),
    type: transaction.type,
    description: transaction.description || "",
    categoryId: transaction.categoryId,
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <Breadcrumb
        items={[
          { label: "Transactions", href: "/transactions" },
          { label: "Edit Transaction" },
        ]}
      />

      <Card className="p-6">
        <h1 className="text-2xl font-bold mb-6">Edit Transaction</h1>
        <TransactionForm
          categories={categoriesResult.data}
          initialData={initialData}
        />
      </Card>
    </div>
  );
}
