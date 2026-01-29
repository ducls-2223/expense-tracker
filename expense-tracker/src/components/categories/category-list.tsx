"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Category } from "@prisma/client";
import { Pencil, Trash2, Tag } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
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
import { Skeleton } from "@/src/components/ui/skeleton";
import { CategoryBadge } from "./category-badge";
import { deleteCategory } from "@/lib/actions/categories";

interface CategoryWithCount extends Category {
  _count?: {
    transactions: number;
  };
}

interface CategoryListProps {
  categories: CategoryWithCount[];
  isLoading?: boolean;
}

export function CategoryList({ categories, isLoading }: CategoryListProps) {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string, name: string) => {
    setDeletingId(id);

    try {
      const result = await deleteCategory(id);

      if (result.success) {
        toast.success(`Category "${name}" deleted successfully`);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error("Failed to delete category");
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-6 w-[200px]" />
                  <Skeleton className="h-4 w-[150px]" />
                </div>
                <div className="flex gap-2">
                  <Skeleton className="h-10 w-20" />
                  <Skeleton className="h-10 w-20" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center p-12 text-center">
          <Tag className="h-12 w-12 text-muted-foreground mb-4" />
          <CardTitle className="mb-2">No categories yet</CardTitle>
          <CardDescription>
            Create your first category to start organizing transactions
          </CardDescription>
        </CardContent>
      </Card>
    );
  }

  // Group categories by type
  const incomeCategories = categories.filter((cat) => cat.type === "income");
  const expenseCategories = categories.filter((cat) => cat.type === "expense");

  return (
    <div className="space-y-6">
      {incomeCategories.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Income Categories</h2>
          <div className="space-y-4">
            {incomeCategories.map((category) => (
              <CategoryItem
                key={category.id}
                category={category}
                onDelete={handleDelete}
                isDeleting={deletingId === category.id}
              />
            ))}
          </div>
        </div>
      )}

      {expenseCategories.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Expense Categories</h2>
          <div className="space-y-4">
            {expenseCategories.map((category) => (
              <CategoryItem
                key={category.id}
                category={category}
                onDelete={handleDelete}
                isDeleting={deletingId === category.id}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface CategoryItemProps {
  category: CategoryWithCount;
  onDelete: (id: string, name: string) => void;
  isDeleting: boolean;
}

function CategoryItem({ category, onDelete, isDeleting }: CategoryItemProps) {
  const router = useRouter();
  const transactionCount = category._count?.transactions || 0;

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CategoryBadge
              name={category.name}
              type={category.type}
              transactionCount={transactionCount}
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push(`/categories/${category.id}/edit`)}
            >
              <Pencil className="h-4 w-4 mr-2" />
              Edit
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" disabled={isDeleting}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Category</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete "{category.name}"?
                    {transactionCount > 0 && (
                      <span className="block mt-2 text-destructive font-medium">
                        This category has {transactionCount}{" "}
                        {transactionCount === 1
                          ? "transaction"
                          : "transactions"}{" "}
                        and cannot be deleted.
                      </span>
                    )}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  {transactionCount === 0 && (
                    <AlertDialogAction
                      onClick={() => onDelete(category.id, category.name)}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      {isDeleting ? "Deleting..." : "Delete"}
                    </AlertDialogAction>
                  )}
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
