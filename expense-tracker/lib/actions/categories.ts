"use server";

import { prisma } from "@/lib/db/prisma";
import { Category } from "@prisma/client";
import { ActionResult } from "@/types";
import { categorySchema, categoryUpdateSchema } from "@/lib/utils/validators";
import { revalidatePath } from "next/cache";

/**
 * Create a new category with unique name validation
 */
export async function createCategory(data: {
  name: string;
  type: "income" | "expense";
}): Promise<ActionResult<Category>> {
  try {
    // Validate input
    const validated = categorySchema.safeParse(data);
    if (!validated.success) {
      const errors = validated.error.issues.map((issue) => issue.message);
      return { success: false, error: errors.join(", ") };
    }

    // Check for duplicate name (case-insensitive)
    const existing = await prisma.category.findFirst({
      where: {
        name: {
          equals: validated.data.name,
          mode: "insensitive",
        },
      },
    });

    if (existing) {
      return {
        success: false,
        error: `Category "${validated.data.name}" already exists`,
      };
    }

    // Create category
    const category = await prisma.category.create({
      data: validated.data,
    });

    revalidatePath("/categories");
    revalidatePath("/transactions");

    return { success: true, data: category };
  } catch (error) {
    console.error("Failed to create category:", error);
    return { success: false, error: "Failed to create category" };
  }
}

/**
 * Update an existing category
 */
export async function updateCategory(data: {
  id: string;
  name: string;
  type: "income" | "expense";
}): Promise<ActionResult<Category>> {
  try {
    // Validate input
    const validated = categoryUpdateSchema.safeParse(data);
    if (!validated.success) {
      const errors = validated.error.issues.map((issue) => issue.message);
      return { success: false, error: errors.join(", ") };
    }

    // Check if category exists
    const existing = await prisma.category.findUnique({
      where: { id: validated.data.id },
    });

    if (!existing) {
      return { success: false, error: "Category not found" };
    }

    // Check for duplicate name (case-insensitive), excluding current category
    const duplicate = await prisma.category.findFirst({
      where: {
        name: {
          equals: validated.data.name,
          mode: "insensitive",
        },
        id: {
          not: validated.data.id,
        },
      },
    });

    if (duplicate) {
      return {
        success: false,
        error: `Category "${validated.data.name}" already exists`,
      };
    }

    // Update category
    const category = await prisma.category.update({
      where: { id: validated.data.id },
      data: {
        name: validated.data.name,
        type: validated.data.type,
      },
    });

    revalidatePath("/categories");
    revalidatePath("/transactions");

    return { success: true, data: category };
  } catch (error) {
    console.error("Failed to update category:", error);
    return { success: false, error: "Failed to update category" };
  }
}

/**
 * Delete a category if it has no transactions
 */
export async function deleteCategory(id: string): Promise<ActionResult<void>> {
  try {
    // Check if category has any transactions
    const transactionCount = await prisma.transaction.count({
      where: { categoryId: id },
    });

    if (transactionCount > 0) {
      return {
        success: false,
        error: `Cannot delete category with ${transactionCount} transaction${transactionCount > 1 ? "s" : ""}`,
      };
    }

    // Delete category
    await prisma.category.delete({
      where: { id },
    });

    revalidatePath("/categories");
    revalidatePath("/transactions");

    return { success: true, data: undefined };
  } catch (error) {
    console.error("Failed to delete category:", error);
    return { success: false, error: "Failed to delete category" };
  }
}

/**
 * Fetch all categories ordered by type and name
 */
export async function getCategories(): Promise<ActionResult<Category[]>> {
  try {
    const categories = await prisma.category.findMany({
      orderBy: [{ type: "asc" }, { name: "asc" }],
    });

    return {
      success: true,
      data: categories,
    };
  } catch (error) {
    console.error("Error fetching categories:", error);
    return {
      success: false,
      error: "Failed to fetch categories",
    };
  }
}

/**
 * Get a single category by ID with transaction count
 */
export async function getCategoryById(
  id: string,
): Promise<ActionResult<Category & { _count?: { transactions: number } }>> {
  try {
    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: { transactions: true },
        },
      },
    });

    if (!category) {
      return { success: false, error: "Category not found" };
    }

    return { success: true, data: category };
  } catch (error) {
    console.error("Failed to fetch category:", error);
    return { success: false, error: "Failed to fetch category" };
  }
}
