import { getCategories } from "@/lib/actions/categories";
import { TransactionForm } from "@/src/components/transactions/transaction-form";
import { Card } from "@/src/components/ui/card";
import { Breadcrumb } from "@/src/components/breadcrumb";

export default async function NewTransactionPage() {
  const result = await getCategories();

  if (!result.success || !result.data) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-2xl">
        <Card className="p-8 text-center">
          <p className="text-lg font-medium text-destructive">
            Error loading categories
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            {!result.success ? result.error : "Unable to load categories"}
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <Breadcrumb
        items={[
          { label: "Transactions", href: "/transactions" },
          { label: "New Transaction" },
        ]}
      />

      <Card className="p-6">
        <h1 className="text-2xl font-bold mb-6">New Transaction</h1>
        <TransactionForm categories={result.data} />
      </Card>
    </div>
  );
}
