import { CategoryForm } from "@/src/components/categories/category-form";
import { Breadcrumb } from "@/src/components/breadcrumb";

export default function NewCategoryPage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <Breadcrumb
        items={[
          { label: "Categories", href: "/categories" },
          { label: "New Category" },
        ]}
      />
      <CategoryForm />
    </div>
  );
}
