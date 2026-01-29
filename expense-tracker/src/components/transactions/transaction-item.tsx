"use client";

import { useState, memo } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Pencil, Trash2 } from "lucide-react";
import { TransactionType, Prisma } from "@prisma/client";
import { toast } from "sonner";
import { Category } from "@/lib/types";
import { formatCurrency } from "@/lib/utils/formatters";
import { deleteTransaction } from "@/lib/actions/transactions";
import { Button } from "@/src/components/ui/button";
import { Card } from "@/src/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/src/components/ui/alert-dialog";

interface TransactionItemProps {
  transaction: {
    id: string;
    amount: Prisma.Decimal;
    date: Date;
    type: TransactionType;
    description: string | null;
    categoryId: string;
    category: Category;
  };
}

export const TransactionItem = memo(function TransactionItem({
  transaction,
}: TransactionItemProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleEdit = () => {
    router.push(`/transactions/${transaction.id}/edit`);
  };

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      const result = await deleteTransaction(transaction.id);

      if (result.success) {
        toast.success("Transaction deleted successfully");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to delete transaction");
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
    } finally {
      setIsDeleting(false);
    }
  };

  const isIncome = transaction.type === TransactionType.income;
  const formattedAmount = formatCurrency(Number(transaction.amount));
  const amountWithSign = isIncome
    ? `+${formattedAmount}`
    : `-${formattedAmount}`;
  const amountColor = isIncome ? "text-green-600" : "text-red-600";

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              {transaction.description && (
                <p className="font-medium text-sm">{transaction.description}</p>
              )}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>{transaction.category.name}</span>
                <span>•</span>
                <span>{format(new Date(transaction.date), "MMM d, yyyy")}</span>
              </div>
            </div>
            <div className={`text-lg font-semibold ${amountColor}`}>
              {amountWithSign}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 ml-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleEdit}
            aria-label="Edit transaction"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                aria-label="Delete transaction"
                disabled={isDeleting}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Transaction</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete this transaction? This action
                  cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} disabled={isDeleting}>
                  {isDeleting ? "Deleting..." : "Delete"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </Card>
  );
});
