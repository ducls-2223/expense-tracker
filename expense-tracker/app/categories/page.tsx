import { Plus } from "lucide-react";
import { Suspense } from "react";

import { Button } from "@/src/components/ui/button";
import { Card, CardContent } from "@/src/components/ui/card";
import { CategoryList } from "@/src/components/categories/category-list";
import { getCategories } from "@/lib/actions/categories";
import Link from "next/link";
import { prisma } from "@/lib/db/prisma";

export default async function CategoriesPage() {
  try {
    // Fetch categories with transaction counts
    const categoriesWithCount = await prisma.category.findMany({
      include: {
        _count: {
          select: { transactions: true },
        },
      },
      orderBy: [{ type: "asc" }, { name: "asc" }],
    });

    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
            <p className="text-muted-foreground">
              Manage your transaction categories
            </p>
          </div>
          <Button asChild>
            <Link href="/categories/new">
              <Plus className="mr-2 h-4 w-4" />
              New Category
            </Link>
          </Button>
        </div>

        <Suspense fallback={<CategoryList categories={[]} isLoading={true} />}>
          <CategoryList categories={categoriesWithCount} />
        </Suspense>
      </div>
    );
  } catch (error) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-destructive">Failed to load categories</p>
          </CardContent>
        </Card>
      </div>
    );
  }
}
