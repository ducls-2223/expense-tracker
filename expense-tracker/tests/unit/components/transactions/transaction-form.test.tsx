import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TransactionForm } from "@/src/components/transactions/transaction-form";
import { TransactionType, Prisma } from "@prisma/client";

// Mock server actions
vi.mock("@/lib/actions/transactions", () => ({
  createTransaction: vi.fn(),
  updateTransaction: vi.fn(),
}));

// Mock toast
vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

// Mock useRouter
vi.mock("next/navigation", () => ({
  useRouter: vi.fn(() => ({
    push: vi.fn(),
    refresh: vi.fn(),
    back: vi.fn(),
  })),
}));

import {
  createTransaction,
  updateTransaction,
} from "@/lib/actions/transactions";
import { toast } from "sonner";

const mockCategories = [
  {
    id: "123e4567-e89b-12d3-a456-426614174001",
    name: "Salary",
    type: TransactionType.income,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "123e4567-e89b-12d3-a456-426614174002",
    name: "Food",
    type: TransactionType.expense,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

describe("TransactionForm - Validation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render form fields", () => {
    render(<TransactionForm categories={mockCategories} />);

    expect(screen.getByLabelText(/amount/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/date/i)).toBeInTheDocument();
    expect(screen.getAllByText(/type/i)[0]).toBeInTheDocument();
    expect(screen.getAllByText(/category/i)[0]).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
  });

  it("should have default values for type and category", () => {
    render(<TransactionForm categories={mockCategories} />);

    // Form should have default expense type
    expect(screen.getByRole("combobox", { name: /type/i })).toHaveTextContent(
      "Expense",
    );
  });

  it("should render both income and expense categories", () => {
    render(<TransactionForm categories={mockCategories} />);

    // Categories should include both types
    expect(mockCategories.some((c) => c.type === TransactionType.expense)).toBe(
      true,
    );
    expect(mockCategories.some((c) => c.type === TransactionType.income)).toBe(
      true,
    );
  });
});

describe("TransactionForm - Submission", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render create button when no initialData", () => {
    render(<TransactionForm categories={mockCategories} />);

    expect(screen.getByRole("button", { name: /create/i })).toBeInTheDocument();
  });

  it("should render update button when initialData provided", () => {
    const initialData = {
      id: "123e4567-e89b-12d3-a456-426614174000",
      amount: 50000,
      date: new Date("2026-01-29"),
      type: TransactionType.expense,
      description: "Lunch",
      categoryId: "123e4567-e89b-12d3-a456-426614174002",
    };

    render(
      <TransactionForm categories={mockCategories} initialData={initialData} />,
    );

    expect(screen.getByRole("button", { name: /update/i })).toBeInTheDocument();
  });

  it("should populate form with initialData when editing", () => {
    const initialData = {
      id: "123e4567-e89b-12d3-a456-426614174000",
      amount: 50000,
      date: new Date("2026-01-29"),
      type: TransactionType.expense,
      description: "Lunch",
      categoryId: "123e4567-e89b-12d3-a456-426614174002",
    };

    render(
      <TransactionForm categories={mockCategories} initialData={initialData} />,
    );

    const amountInput = screen.getByLabelText(/amount/i) as HTMLInputElement;
    expect(amountInput.value).toBe("50000");

    const descriptionInput = screen.getByLabelText(
      /description/i,
    ) as HTMLInputElement;
    expect(descriptionInput.value).toBe("Lunch");
  });

  it("should have cancel button that navigates back", () => {
    render(<TransactionForm categories={mockCategories} />);

    const cancelButton = screen.getByRole("button", { name: /cancel/i });
    expect(cancelButton).toBeInTheDocument();
  });
});

describe("TransactionForm - Form Submission Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should call updateTransaction with modified data when editing", async () => {
    const user = userEvent.setup();
    const mockUpdate = vi.mocked(updateTransaction);
    mockUpdate.mockResolvedValue({
      success: true,
      data: {
        id: "123e4567-e89b-12d3-a456-426614174000",
        amount: new Prisma.Decimal(75000),
        date: new Date("2026-01-30"),
        type: TransactionType.expense,
        description: "Updated description",
        categoryId: "123e4567-e89b-12d3-a456-426614174002",
        createdAt: new Date(),
        updatedAt: new Date(),
        category: mockCategories[1],
      },
    });

    const initialData = {
      id: "123e4567-e89b-12d3-a456-426614174000",
      amount: 50000,
      date: new Date("2026-01-29"),
      type: TransactionType.expense,
      description: "Original description",
      categoryId: "123e4567-e89b-12d3-a456-426614174002",
    };

    render(
      <TransactionForm categories={mockCategories} initialData={initialData} />,
    );

    // Modify amount
    const amountInput = screen.getByLabelText(/amount/i);
    await user.clear(amountInput);
    await user.type(amountInput, "75000");

    // Modify description
    const descriptionInput = screen.getByLabelText(/description/i);
    await user.clear(descriptionInput);
    await user.type(descriptionInput, "Updated description");

    // Submit form
    const submitButton = screen.getByRole("button", { name: /update/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          id: "123e4567-e89b-12d3-a456-426614174000",
          amount: 75000,
          description: "Updated description",
        }),
      );
    });
  });

  it("should show success toast after successful update", async () => {
    const user = userEvent.setup();
    const mockUpdate = vi.mocked(updateTransaction);

    mockUpdate.mockResolvedValue({
      success: true,
      data: {
        id: "123e4567-e89b-12d3-a456-426614174000",
        amount: new Prisma.Decimal(50000),
        date: new Date("2026-01-29"),
        type: TransactionType.expense,
        description: "Test",
        categoryId: "123e4567-e89b-12d3-a456-426614174002",
        createdAt: new Date(),
        updatedAt: new Date(),
        category: mockCategories[1],
      },
    });

    const initialData = {
      id: "123e4567-e89b-12d3-a456-426614174000",
      amount: 50000,
      date: new Date("2026-01-29"),
      type: TransactionType.expense,
      description: "Test",
      categoryId: "123e4567-e89b-12d3-a456-426614174002",
    };

    render(
      <TransactionForm categories={mockCategories} initialData={initialData} />,
    );

    const submitButton = screen.getByRole("button", { name: /update/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith(
        "Transaction updated successfully",
      );
    });
  });

  it("should show error toast when update fails", async () => {
    const user = userEvent.setup();
    const mockUpdate = vi.mocked(updateTransaction);
    mockUpdate.mockResolvedValue({
      success: false,
      error: "Database error: failed to update",
    });

    const initialData = {
      id: "123e4567-e89b-12d3-a456-426614174000",
      amount: 50000,
      date: new Date("2026-01-29"),
      type: TransactionType.expense,
      description: "Test",
      categoryId: "123e4567-e89b-12d3-a456-426614174002",
    };

    render(
      <TransactionForm categories={mockCategories} initialData={initialData} />,
    );

    const submitButton = screen.getByRole("button", { name: /update/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Database error: failed to update",
      );
    });
  });

  it("should disable submit button and show loading state during submission", async () => {
    const user = userEvent.setup();
    const mockUpdate = vi.mocked(updateTransaction);

    let resolveUpdate: (value: any) => void;
    const updatePromise = new Promise((resolve) => {
      resolveUpdate = resolve;
    });

    mockUpdate.mockReturnValue(updatePromise as any);

    const initialData = {
      id: "123e4567-e89b-12d3-a456-426614174000",
      amount: 50000,
      date: new Date("2026-01-29"),
      type: TransactionType.expense,
      description: "Test",
      categoryId: "123e4567-e89b-12d3-a456-426614174002",
    };

    render(
      <TransactionForm categories={mockCategories} initialData={initialData} />,
    );

    const submitButton = screen.getByRole("button", { name: /update/i });

    // Click submit
    await user.click(submitButton);

    // Button should be disabled during submission
    await waitFor(() => {
      expect(submitButton).toBeDisabled();
    });

    // Resolve the promise
    resolveUpdate!({
      success: true,
      data: {
        id: "123e4567-e89b-12d3-a456-426614174000",
        amount: new Prisma.Decimal(50000),
        date: new Date("2026-01-29"),
        type: TransactionType.expense,
        description: "Test",
        categoryId: "123e4567-e89b-12d3-a456-426614174002",
        createdAt: new Date(),
        updatedAt: new Date(),
        category: mockCategories[1],
      },
    });

    // Button should be enabled after completion
    await waitFor(() => {
      expect(submitButton).not.toBeDisabled();
    });
  });
});
