import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TransactionItem } from "@/src/components/transactions/transaction-item";
import { TransactionType, Prisma } from "@prisma/client";

// Mock delete action
vi.mock("@/lib/actions/transactions", () => ({
  deleteTransaction: vi.fn(),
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
  })),
}));

const mockExpenseTransaction = {
  id: "123e4567-e89b-12d3-a456-426614174000",
  amount: new Prisma.Decimal(50000),
  date: new Date("2026-01-29"),
  type: TransactionType.expense,
  description: "Lunch at restaurant",
  categoryId: "123e4567-e89b-12d3-a456-426614174001",
  createdAt: new Date("2026-01-29T10:00:00Z"),
  updatedAt: new Date("2026-01-29T10:00:00Z"),
  category: {
    id: "123e4567-e89b-12d3-a456-426614174001",
    name: "Food",
    type: TransactionType.expense,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
};

const mockIncomeTransaction = {
  id: "123e4567-e89b-12d3-a456-426614174002",
  amount: new Prisma.Decimal(2000000),
  date: new Date("2026-01-25"),
  type: TransactionType.income,
  description: "Monthly salary",
  categoryId: "123e4567-e89b-12d3-a456-426614174003",
  createdAt: new Date("2026-01-25T08:00:00Z"),
  updatedAt: new Date("2026-01-25T08:00:00Z"),
  category: {
    id: "123e4567-e89b-12d3-a456-426614174003",
    name: "Salary",
    type: TransactionType.income,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
};

describe("TransactionItem - Display", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render expense transaction with correct data", () => {
    render(<TransactionItem transaction={mockExpenseTransaction} />);

    expect(screen.getByText("Lunch at restaurant")).toBeInTheDocument();
    expect(screen.getByText("Food")).toBeInTheDocument();
    expect(screen.getByText(/50\.000/)).toBeInTheDocument();
    expect(screen.getByText(/Jan 29, 2026/i)).toBeInTheDocument();
  });

  it("should render income transaction with correct data", () => {
    render(<TransactionItem transaction={mockIncomeTransaction} />);

    expect(screen.getByText("Monthly salary")).toBeInTheDocument();
    expect(screen.getByText("Salary")).toBeInTheDocument();
    expect(screen.getByText(/2\.000\.000/)).toBeInTheDocument();
    expect(screen.getByText(/Jan 25, 2026/i)).toBeInTheDocument();
  });

  it("should display expense amount with red indicator", () => {
    render(<TransactionItem transaction={mockExpenseTransaction} />);

    const amountElement = screen.getByText(/50\.000/);
    // Check for expense styling (red color or minus sign)
    expect(amountElement.textContent).toContain("-");
    expect(amountElement.textContent).toContain("50.000");
  });

  it("should display income amount with green indicator", () => {
    render(<TransactionItem transaction={mockIncomeTransaction} />);

    const amountElement = screen.getByText(/2\.000\.000/);
    // Check for income styling (green color or plus sign)
    expect(amountElement.textContent).toContain("+");
    expect(amountElement.textContent).toContain("2.000.000");
  });

  it("should render without description when not provided", () => {
    const transactionWithoutDescription = {
      ...mockExpenseTransaction,
      description: null,
    };

    render(<TransactionItem transaction={transactionWithoutDescription} />);

    expect(screen.getByText("Food")).toBeInTheDocument();
    expect(screen.queryByText("Lunch at restaurant")).not.toBeInTheDocument();
  });
});

describe("TransactionItem - Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render edit button", () => {
    render(<TransactionItem transaction={mockExpenseTransaction} />);

    const editButton = screen.getByRole("button", { name: /edit/i });
    expect(editButton).toBeInTheDocument();
  });

  it("should render delete button", () => {
    render(<TransactionItem transaction={mockExpenseTransaction} />);

    const deleteButton = screen.getByRole("button", { name: /delete/i });
    expect(deleteButton).toBeInTheDocument();
  });

  it("should have clickable edit button", async () => {
    const user = userEvent.setup();

    render(<TransactionItem transaction={mockExpenseTransaction} />);

    const editButton = screen.getByRole("button", { name: /edit/i });
    expect(editButton).toBeEnabled();

    // Verify button is interactive
    await user.click(editButton);
    // Navigation will be tested in integration tests
  });
});
