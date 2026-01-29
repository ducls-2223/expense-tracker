import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TransactionList } from "@/src/components/transactions/transaction-list";
import { TransactionType, Prisma } from "@prisma/client";

// Mock TransactionItem to avoid useRouter issues
vi.mock("@/src/components/transactions/transaction-item", () => ({
  TransactionItem: ({ transaction }: any) => (
    <div data-testid={`transaction-${transaction.id}`}>
      <span>{transaction.description}</span>
      <span>{transaction.category.name}</span>
    </div>
  ),
}));

const mockTransactions = [
  {
    id: "123e4567-e89b-12d3-a456-426614174001",
    amount: new Prisma.Decimal(50000),
    date: new Date("2026-01-29"),
    type: TransactionType.expense,
    description: "Lunch",
    categoryId: "cat-001",
    createdAt: new Date(),
    updatedAt: new Date(),
    category: {
      id: "cat-001",
      name: "Food",
      type: TransactionType.expense,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  },
  {
    id: "123e4567-e89b-12d3-a456-426614174002",
    amount: new Prisma.Decimal(2000000),
    date: new Date("2026-01-25"),
    type: TransactionType.income,
    description: "Salary",
    categoryId: "cat-002",
    createdAt: new Date(),
    updatedAt: new Date(),
    category: {
      id: "cat-002",
      name: "Work",
      type: TransactionType.income,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  },
];

describe("TransactionList - Display", () => {
  it("should render list of transactions", () => {
    render(<TransactionList transactions={mockTransactions} />);

    expect(screen.getByText("Lunch")).toBeInTheDocument();
    expect(screen.getByText("Salary")).toBeInTheDocument();
  });

  it("should render correct number of transaction items", () => {
    render(<TransactionList transactions={mockTransactions} />);

    // Check for category names which appear in each item
    expect(screen.getByText("Food")).toBeInTheDocument();
    expect(screen.getByText("Work")).toBeInTheDocument();
  });

  it("should render empty state when no transactions", () => {
    render(<TransactionList transactions={[]} />);

    expect(screen.getByText(/no transactions/i)).toBeInTheDocument();
  });

  it("should show empty state message", () => {
    render(<TransactionList transactions={[]} />);

    expect(
      screen.getByText(/start by creating your first transaction/i),
    ).toBeInTheDocument();
  });
});

describe("TransactionList - Loading State", () => {
  it("should render loading skeleton when isLoading is true", () => {
    render(<TransactionList transactions={[]} isLoading={true} />);

    // Loading skeleton should be present
    expect(screen.queryByText(/no transactions/i)).not.toBeInTheDocument();
  });

  it("should not render transactions when loading", () => {
    render(
      <TransactionList transactions={mockTransactions} isLoading={true} />,
    );

    expect(screen.queryByText("Lunch")).not.toBeInTheDocument();
    expect(screen.queryByText("Salary")).not.toBeInTheDocument();
  });
});

describe("TransactionList - Pagination", () => {
  it("should display pagination info when provided", () => {
    const pagination = {
      currentPage: 1,
      totalPages: 5,
      totalItems: 50,
    };

    render(
      <TransactionList
        transactions={mockTransactions}
        pagination={pagination}
      />,
    );

    expect(screen.getByText(/page 1 of 5/i)).toBeInTheDocument();
  });

  it("should not show pagination when not provided", () => {
    render(<TransactionList transactions={mockTransactions} />);

    expect(screen.queryByText(/page/i)).not.toBeInTheDocument();
  });
});

describe("TransactionList - Export Button", () => {
  it("should render export button", () => {
    render(
      <TransactionList transactions={mockTransactions} onExport={vi.fn()} />,
    );

    expect(screen.getByRole("button", { name: /export/i })).toBeInTheDocument();
  });

  it("should call onExport when export button is clicked", async () => {
    const onExport = vi.fn();
    render(
      <TransactionList transactions={mockTransactions} onExport={onExport} />,
    );

    const exportButton = screen.getByRole("button", { name: /export/i });
    await userEvent.click(exportButton);

    expect(onExport).toHaveBeenCalledTimes(1);
  });

  it("should not render export button when onExport is not provided", () => {
    render(<TransactionList transactions={mockTransactions} />);

    expect(
      screen.queryByRole("button", { name: /export/i }),
    ).not.toBeInTheDocument();
  });

  it("should disable export button when isExporting is true", () => {
    render(
      <TransactionList
        transactions={mockTransactions}
        onExport={vi.fn()}
        isExporting={true}
      />,
    );

    const exportButton = screen.getByRole("button", { name: /export/i });
    expect(exportButton).toBeDisabled();
  });

  it("should show loading text when isExporting", () => {
    render(
      <TransactionList
        transactions={mockTransactions}
        onExport={vi.fn()}
        isExporting={true}
      />,
    );

    expect(screen.getByText(/exporting/i)).toBeInTheDocument();
  });
});
