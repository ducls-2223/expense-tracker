# API Contracts: Server Actions & API Routes

**Phase**: 1 - Design  
**Date**: January 29, 2026  
**Purpose**: Define Server Actions and API Routes for the expense tracker application

---

## Overview

This application uses **Next.js Server Actions** for most data mutations and queries, with traditional **API Routes** only for specialized endpoints like CSV export.

**Architecture**:

- **Server Actions**: Primary method for CRUD operations (create, read, update, delete)
- **Server Components**: Fetch data directly in components
- **API Routes**: Used only for file downloads and external integrations

---

## Server Actions

### Transaction Actions

**File**: `lib/actions/transactions.ts`

#### 1. createTransaction

**Purpose**: Create a new transaction

**Input**:

```typescript
{
  amount: number          // Required, positive
  date: Date             // Required
  type: 'income' | 'expense'  // Required
  description?: string   // Optional, max 255 chars
  categoryId: string     // Required, valid UUID
}
```

**Output**:

```typescript
{
  success: boolean
  data?: Transaction & { category: Category }
  error?: string
}
```

**Validation**:

- Amount must be positive
- Amount max 99,999,999.99
- Date must be valid
- Category must exist
- Type must match category type

**Error Cases**:

- Invalid input data → Validation error
- Category not found → "Category not found"
- Database error → "Failed to create transaction"

#### 2. updateTransaction

**Purpose**: Update an existing transaction

**Input**:

```typescript
{
  id: string             // Required, valid UUID
  amount: number         // Required, positive
  date: Date            // Required
  type: 'income' | 'expense'  // Required
  description?: string  // Optional, max 255 chars
  categoryId: string    // Required, valid UUID
}
```

**Output**:

```typescript
{
  success: boolean
  data?: Transaction & { category: Category }
  error?: string
}
```

**Validation**: Same as createTransaction plus:

- Transaction ID must exist

**Error Cases**:

- Transaction not found → "Transaction not found"
- Invalid input data → Validation error
- Category not found → "Category not found"
- Database error → "Failed to update transaction"

#### 3. deleteTransaction

**Purpose**: Delete a transaction

**Input**:

```typescript
{
  id: string; // Required, valid UUID
}
```

**Output**:

```typescript
{
  success: boolean
  error?: string
}
```

**Error Cases**:

- Transaction not found → "Transaction not found"
- Database error → "Failed to delete transaction"

#### 4. getTransactions

**Purpose**: Get transactions with optional filters

**Input**:

```typescript
{
  startDate?: Date
  endDate?: Date
  categoryId?: string
  type?: 'income' | 'expense'
  searchTerm?: string
  limit?: number        // Default 100
  offset?: number       // Default 0
}
```

**Output**:

```typescript
{
  success: boolean
  data?: {
    transactions: Array<Transaction & { category: Category }>
    total: number
    hasMore: boolean
  }
  error?: string
}
```

**Behavior**:

- Returns transactions ordered by date descending
- Applies all provided filters (AND logic)
- Search matches description (case-insensitive)
- Includes category information

**Error Cases**:

- Invalid filters → Validation error
- Database error → "Failed to fetch transactions"

#### 5. getTransactionById

**Purpose**: Get a single transaction by ID

**Input**:

```typescript
{
  id: string; // Required, valid UUID
}
```

**Output**:

```typescript
{
  success: boolean
  data?: Transaction & { category: Category }
  error?: string
}
```

**Error Cases**:

- Transaction not found → "Transaction not found"
- Database error → "Failed to fetch transaction"

---

### Category Actions

**File**: `lib/actions/categories.ts`

#### 1. createCategory

**Purpose**: Create a new category

**Input**:

```typescript
{
  name: string; // Required, 1-50 chars, unique
  type: "income" | "expense"; // Required
}
```

**Output**:

```typescript
{
  success: boolean
  data?: Category
  error?: string
}
```

**Validation**:

- Name must be 1-50 characters
- Name must be unique (case-insensitive)
- Type must be 'income' or 'expense'

**Error Cases**:

- Duplicate name → "Category name already exists"
- Invalid input → Validation error
- Database error → "Failed to create category"

#### 2. updateCategory

**Purpose**: Update an existing category

**Input**:

```typescript
{
  id: string; // Required, valid UUID
  name: string; // Required, 1-50 chars
  type: "income" | "expense"; // Required
}
```

**Output**:

```typescript
{
  success: boolean
  data?: Category
  error?: string
}
```

**Validation**: Same as createCategory plus:

- Category ID must exist
- If name changes, new name must be unique

**Behavior**:

- Existing transactions keep the category reference
- Transactions reflect updated category name in queries

**Error Cases**:

- Category not found → "Category not found"
- Duplicate name → "Category name already exists"
- Invalid input → Validation error
- Database error → "Failed to update category"

#### 3. deleteCategory

**Purpose**: Delete a category

**Input**:

```typescript
{
  id: string; // Required, valid UUID
}
```

**Output**:

```typescript
{
  success: boolean
  error?: string
}
```

**Validation**:

- Cannot delete if transactions exist

**Error Cases**:

- Category not found → "Category not found"
- Has transactions → "Cannot delete category with existing transactions. Please reassign or delete transactions first."
- Database error → "Failed to delete category"

#### 4. getCategories

**Purpose**: Get all categories

**Input**: None

**Output**:

```typescript
{
  success: boolean
  data?: {
    categories: Category[]
    incomeCategories: Category[]
    expenseCategories: Category[]
  }
  error?: string
}
```

**Behavior**:

- Returns all categories
- Groups by type for convenience
- Ordered by name ascending

**Error Cases**:

- Database error → "Failed to fetch categories"

#### 5. getCategoryById

**Purpose**: Get a single category by ID

**Input**:

```typescript
{
  id: string; // Required, valid UUID
}
```

**Output**:

```typescript
{
  success: boolean
  data?: Category & { _count: { transactions: number } }
  error?: string
}
```

**Behavior**:

- Includes transaction count

**Error Cases**:

- Category not found → "Category not found"
- Database error → "Failed to fetch category"

---

### Dashboard Actions

**File**: `lib/actions/dashboard.ts`

#### 1. getDashboardSummary

**Purpose**: Get income, expense, and balance for a period

**Input**:

```typescript
{
  startDate: Date; // Required
  endDate: Date; // Required
  period: "daily" | "weekly" | "monthly"; // Required
}
```

**Output**:

```typescript
{
  success: boolean
  data?: {
    totalIncome: number
    totalExpense: number
    netBalance: number
    period: 'daily' | 'weekly' | 'monthly'
    startDate: Date
    endDate: Date
  }
  error?: string
}
```

**Calculation**:

- `totalIncome` = SUM(amount) WHERE type = 'income'
- `totalExpense` = SUM(amount) WHERE type = 'expense'
- `netBalance` = totalIncome - totalExpense

**Error Cases**:

- Invalid dates → Validation error
- Database error → "Failed to fetch dashboard summary"

#### 2. getCategoryBreakdown

**Purpose**: Get spending/income by category for a period

**Input**:

```typescript
{
  startDate: Date        // Required
  endDate: Date         // Required
  type?: 'income' | 'expense'  // Optional, filter by type
}
```

**Output**:

```typescript
{
  success: boolean
  data?: Array<{
    categoryId: string
    categoryName: string
    categoryType: 'income' | 'expense'
    total: number
    transactionCount: number
    percentage: number  // Percentage of total in this type
  }>
  error?: string
}
```

**Behavior**:

- Groups transactions by category
- Calculates totals and counts
- Calculates percentage of total
- Ordered by total descending

**Error Cases**:

- Invalid dates → Validation error
- Database error → "Failed to fetch category breakdown"

#### 3. getPeriodData

**Purpose**: Get income/expense aggregated by time period

**Input**:

```typescript
{
  startDate: Date; // Required
  endDate: Date; // Required
  period: "daily" | "weekly" | "monthly"; // Required
}
```

**Output**:

```typescript
{
  success: boolean
  data?: Array<{
    period: string      // "2026-01-15" | "2026-W03" | "2026-01"
    income: number
    expense: number
    net: number
  }>
  error?: string
}
```

**Format**:

- Daily: "YYYY-MM-DD" (e.g., "2026-01-15")
- Weekly: "YYYY-Www" (e.g., "2026-W03")
- Monthly: "YYYY-MM" (e.g., "2026-01")

**Behavior**:

- Groups transactions by specified period
- Calculates totals for each period
- Returns array ordered by period ascending

**Error Cases**:

- Invalid dates → Validation error
- Invalid period → Validation error
- Database error → "Failed to fetch period data"

---

## API Routes

### CSV Export Endpoint

**File**: `app/api/transactions/export/route.ts`

#### GET /api/transactions/export

**Purpose**: Export transactions to CSV file

**Query Parameters**:

```typescript
{
  startDate?: string     // ISO date string
  endDate?: string       // ISO date string
  categoryId?: string    // UUID
  type?: 'income' | 'expense'
  searchTerm?: string
}
```

**Response**:

- **Success (200)**:
  - Content-Type: `text/csv; charset=utf-8`
  - Content-Disposition: `attachment; filename="transactions-YYYY-MM-DD.csv"`
  - Body: CSV data with BOM for Excel compatibility

**CSV Format**:

```csv
Date,Type,Category,Amount,Description
2026-01-15,income,Salary,5000.00,January salary
2026-01-16,expense,Food,25.50,Lunch at cafe
```

**Columns**:

1. Date (YYYY-MM-DD format)
2. Type (income or expense)
3. Category (category name)
4. Amount (decimal with 2 places)
5. Description (escaped, quoted if contains comma/newline)

**Error Responses**:

- **400 Bad Request**: Invalid query parameters

  ```json
  { "error": "Invalid date format" }
  ```

- **500 Internal Server Error**: Server error
  ```json
  { "error": "Failed to export transactions" }
  ```

**Implementation Notes**:

- Include UTF-8 BOM (`\uFEFF`) at start for Excel compatibility
- Escape double quotes by doubling them
- Quote fields containing commas, newlines, or quotes
- Apply same filters as getTransactions action
- Stream response for large datasets (>1000 records)

---

### Health Check Endpoint

**File**: `app/api/health/route.ts`

#### GET /api/health

**Purpose**: Check API and database health

**Response**:

```json
{
  "status": "healthy",
  "timestamp": "2026-01-29T10:30:00.000Z",
  "database": "connected"
}
```

**Status Codes**:

- **200**: All systems healthy
- **503**: Database connection failed

**Error Response** (503):

```json
{
  "status": "unhealthy",
  "timestamp": "2026-01-29T10:30:00.000Z",
  "database": "disconnected",
  "error": "Connection timeout"
}
```

---

## Error Handling Pattern

### Standard Error Response

All Server Actions return a consistent error format:

```typescript
{
  success: false,
  error: string  // User-friendly error message
}
```

**Error Types**:

1. **Validation Errors**: From Zod schema validation
   - Message: Specific field errors (e.g., "Amount must be positive")

2. **Not Found Errors**: Resource doesn't exist
   - Message: "Transaction not found" or "Category not found"

3. **Constraint Errors**: Business logic violations
   - Message: "Cannot delete category with existing transactions"

4. **Database Errors**: Unexpected database issues
   - Message: Generic message (e.g., "Failed to create transaction")
   - Logged: Detailed error for debugging

### Error Handling in Components

```typescript
"use server";

export async function createTransaction(input: TransactionInput) {
  try {
    // Validate input
    const validated = transactionSchema.parse(input);

    // Perform operation
    const transaction = await prisma.transaction.create({
      data: validated,
      include: { category: true },
    });

    // Revalidate cache
    revalidatePath("/transactions");

    return { success: true, data: transaction };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }

    console.error("Failed to create transaction:", error);
    return { success: false, error: "Failed to create transaction" };
  }
}
```

---

## Caching & Revalidation

### Server Component Caching

**Default behavior**: Server Components are cached

**Revalidation triggers**:

- After create transaction → `revalidatePath('/transactions')`
- After update transaction → `revalidatePath('/transactions')`
- After delete transaction → `revalidatePath('/transactions')`
- After category changes → `revalidatePath('/transactions')` and `revalidatePath('/categories')`

**Cache tags** (for more granular control):

```typescript
// Tag transactions by category
{
  tags: [`category-${categoryId}`];
}

// Revalidate specific category
revalidateTag(`category-${categoryId}`);
```

### Client-Side State

**Optimistic Updates**:

```typescript
// Before server action
const optimisticTransaction = { ...newTransaction, id: "temp-id" };
setTransactions((prev) => [optimisticTransaction, ...prev]);

// Call server action
const result = await createTransaction(newTransaction);

// Update with real data or rollback
if (result.success) {
  setTransactions((prev) =>
    prev.map((t) => (t.id === "temp-id" ? result.data : t)),
  );
} else {
  // Rollback optimistic update
  setTransactions((prev) => prev.filter((t) => t.id !== "temp-id"));
  // Show error
}
```

---

## Rate Limiting & Security

### Server Actions

**Built-in Protection**:

- CSRF protection (Next.js automatic)
- Server-side only execution
- No direct database access from client

**Additional Measures**:

- Input validation with Zod
- Sanitize user inputs
- Use parameterized queries (Prisma handles this)

### API Routes

**CSV Export**:

- Limit concurrent exports (implement queue if needed)
- Max 10,000 records per export
- Timeout after 30 seconds

**Future Enhancements**:

- Rate limiting per IP
- Authentication/authorization
- Request logging

---

## Testing Contracts

### Server Action Tests

**Example**: Test createTransaction

```typescript
describe("createTransaction", () => {
  it("should create transaction successfully", async () => {
    const input = {
      amount: 100,
      date: new Date(),
      type: "expense" as const,
      categoryId: "existing-category-id",
    };

    const result = await createTransaction(input);

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.data?.amount).toBe(100);
  });

  it("should return error for negative amount", async () => {
    const input = {
      amount: -100,
      date: new Date(),
      type: "expense" as const,
      categoryId: "existing-category-id",
    };

    const result = await createTransaction(input);

    expect(result.success).toBe(false);
    expect(result.error).toContain("positive");
  });
});
```

### API Route Tests

**Example**: Test CSV export

```typescript
describe("GET /api/transactions/export", () => {
  it("should return CSV file", async () => {
    const response = await fetch("/api/transactions/export");

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/csv");

    const csv = await response.text();
    expect(csv).toContain("Date,Type,Category,Amount,Description");
  });

  it("should filter by date range", async () => {
    const response = await fetch(
      "/api/transactions/export?startDate=2026-01-01&endDate=2026-01-31",
    );

    expect(response.status).toBe(200);
    // Verify filtered data
  });
});
```

---

## Summary

This contract defines:

- **5 Transaction Server Actions**: create, update, delete, get, getById
- **5 Category Server Actions**: create, update, delete, get, getById
- **3 Dashboard Server Actions**: summary, breakdown, period data
- **2 API Routes**: CSV export, health check

All actions follow consistent patterns:

- Type-safe inputs/outputs
- Validation with Zod
- Error handling with user-friendly messages
- Revalidation for cache updates

Ready to proceed with quickstart guide creation.
