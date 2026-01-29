import { notFound } from "next/navigation";
import { CategoryForm } from "@/src/components/categories/category-form";
import { Breadcrumb } from "@/src/components/breadcrumb";
import { getCategoryById } from "@/lib/actions/categories";

interface EditCategoryPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditCategoryPage({
  params,
}: EditCategoryPageProps) {
  const { id } = await params;

  const result = await getCategoryById(id);

  if (!result.success) {
    notFound();
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Breadcrumb
        items={[
          { label: "Categories", href: "/categories" },
          { label: "Edit Category" },
        ]}
      />
      <CategoryForm initialData={result.data} />
    </div>
  );
}
