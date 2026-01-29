import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRouter } from "next/navigation";
import { TransactionForm } from "@/src/components/transactions/transaction-form";
import { createTransaction } from "@/lib/actions/transactions";
import { toast } from "sonner";

// Mock dependencies
vi.mock("next/navigation", () => ({
  useRouter: vi.fn(),
}));

vi.mock("@/lib/actions/transactions", () => ({
  createTransaction: vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe("Transaction Create Flow (Integration)", () => {
  const mockRouter = {
    push: vi.fn(),
    refresh: vi.fn(),
  };

  const mockCategories = [
    {
      id: "cat-1",
      name: "Food & Dining",
      type: "expense" as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "cat-2",
      name: "Salary",
      type: "income" as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    (useRouter as any).mockReturnValue(mockRouter);
  });

  it("should complete full transaction creation flow successfully", async () => {
    const user = userEvent.setup();

    // Mock successful creation
    (createTransaction as any).mockResolvedValue({
      success: true,
      data: {
        id: "txn-1",
        amount: 50000,
        date: new Date(),
        type: "expense",
        description: "Lunch at restaurant",
        categoryId: "cat-1",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    render(<TransactionForm categories={mockCategories} />);

    // Step 1: Fill in amount
    const amountInput = screen.getByLabelText(/amount/i);
    await user.clear(amountInput);
    await user.type(amountInput, "50000");

    // Step 2: Select type
    const typeSelect = screen.getByRole("combobox", { name: /type/i });
    await user.click(typeSelect);
    const expenseOption = await screen.findByRole("option", {
      name: /expense/i,
    });
    await user.click(expenseOption);

    // Step 3: Select category
    const categorySelect = screen.getByRole("combobox", { name: /category/i });
    await user.click(categorySelect);
    const foodOption = await screen.findByRole("option", {
      name: /food & dining/i,
    });
    await user.click(foodOption);

    // Step 4: Fill in description
    const descriptionInput = screen.getByLabelText(/description/i);
    await user.type(descriptionInput, "Lunch at restaurant");

    // Step 5: Submit form
    const submitButton = screen.getByRole("button", {
      name: /create transaction/i,
    });
    await user.click(submitButton);

    // Verify API was called with correct data
    await waitFor(() => {
      expect(createTransaction).toHaveBeenCalledWith(
        expect.objectContaining({
          amount: 50000,
          type: "expense",
          categoryId: "cat-1",
          description: "Lunch at restaurant",
          date: expect.any(Date),
        }),
      );
    });

    // Verify success feedback
    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith(
        "Transaction created successfully",
      );
    });

    // Verify navigation
    expect(mockRouter.push).toHaveBeenCalledWith("/transactions");
  });

  it("should handle validation errors during creation", async () => {
    const user = userEvent.setup();

    render(<TransactionForm categories={mockCategories} />);

    // Try to submit without filling required fields
    const submitButton = screen.getByRole("button", {
      name: /create transaction/i,
    });
    await user.click(submitButton);

    // Verify validation errors are shown
    await waitFor(() => {
      expect(screen.getByText(/amount is required/i)).toBeInTheDocument();
    });

    // Verify API was not called
    expect(createTransaction).not.toHaveBeenCalled();
  });

  it("should handle server errors during creation", async () => {
    const user = userEvent.setup();

    // Mock server error
    (createTransaction as any).mockResolvedValue({
      success: false,
      error: "Database connection failed",
    });

    render(<TransactionForm categories={mockCategories} />);

    // Fill in valid data
    const amountInput = screen.getByLabelText(/amount/i);
    await user.clear(amountInput);
    await user.type(amountInput, "50000");

    const typeSelect = screen.getByRole("combobox", { name: /type/i });
    await user.click(typeSelect);
    const expenseOption = await screen.findByRole("option", {
      name: /expense/i,
    });
    await user.click(expenseOption);

    const categorySelect = screen.getByRole("combobox", { name: /category/i });
    await user.click(categorySelect);
    const foodOption = await screen.findByRole("option", {
      name: /food & dining/i,
    });
    await user.click(foodOption);

    // Submit form
    const submitButton = screen.getByRole("button", {
      name: /create transaction/i,
    });
    await user.click(submitButton);

    // Verify error feedback
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Database connection failed");
    });

    // Verify no navigation on error
    expect(mockRouter.push).not.toHaveBeenCalled();
  });

  it("should handle network errors gracefully", async () => {
    const user = userEvent.setup();

    // Mock network error
    (createTransaction as any).mockRejectedValue(
      new Error("Network request failed"),
    );

    render(<TransactionForm categories={mockCategories} />);

    // Fill in valid data
    const amountInput = screen.getByLabelText(/amount/i);
    await user.clear(amountInput);
    await user.type(amountInput, "50000");

    const typeSelect = screen.getByRole("combobox", { name: /type/i });
    await user.click(typeSelect);
    const expenseOption = await screen.findByRole("option", {
      name: /expense/i,
    });
    await user.click(expenseOption);

    const categorySelect = screen.getByRole("combobox", { name: /category/i });
    await user.click(categorySelect);
    const foodOption = await screen.findByRole("option", {
      name: /food & dining/i,
    });
    await user.click(foodOption);

    // Submit form
    const submitButton = screen.getByRole("button", {
      name: /create transaction/i,
    });
    await user.click(submitButton);

    // Verify error feedback
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Failed to create transaction. Please try again.",
      );
    });
  });

  it("should show loading state during submission", async () => {
    const user = userEvent.setup();

    // Mock delayed response
    (createTransaction as any).mockImplementation(
      () =>
        new Promise((resolve) =>
          setTimeout(
            () =>
              resolve({
                success: true,
                data: { id: "txn-1" },
              }),
            100,
          ),
        ),
    );

    render(<TransactionForm categories={mockCategories} />);

    // Fill in minimum required data
    const amountInput = screen.getByLabelText(/amount/i);
    await user.clear(amountInput);
    await user.type(amountInput, "50000");

    const typeSelect = screen.getByRole("combobox", { name: /type/i });
    await user.click(typeSelect);
    const expenseOption = await screen.findByRole("option", {
      name: /expense/i,
    });
    await user.click(expenseOption);

    const categorySelect = screen.getByRole("combobox", { name: /category/i });
    await user.click(categorySelect);
    const foodOption = await screen.findByRole("option", {
      name: /food & dining/i,
    });
    await user.click(foodOption);

    // Submit form
    const submitButton = screen.getByRole("button", {
      name: /create transaction/i,
    });
    await user.click(submitButton);

    // Verify button shows loading state
    await waitFor(() => {
      expect(submitButton).toBeDisabled();
      expect(submitButton).toHaveTextContent(/creating/i);
    });
  });
});
