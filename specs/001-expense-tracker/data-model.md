# Data Model: Expense Tracker

**Phase**: 1 - Design  
**Date**: January 29, 2026  
**Purpose**: Define database schema, entities, relationships, and validation rules

---

## Entity Relationship Diagram

```
┌─────────────────────────┐
│       Category          │
├─────────────────────────┤
│ id: String (UUID)       │
│ name: String            │
│ type: Enum              │
│ createdAt: DateTime     │
│ updatedAt: DateTime     │
└─────────────────────────┘
           │
           │ 1:N
           │
           ▼
┌─────────────────────────┐
│      Transaction        │
├─────────────────────────┤
│ id: String (UUID)       │
│ amount: Decimal         │
│ date: DateTime          │
│ type: Enum              │
│ description: String?    │
│ categoryId: String      │
│ createdAt: DateTime     │
│ updatedAt: DateTime     │
└─────────────────────────┘
```

**Relationship**: A Category has many Transactions. A Transaction belongs to one Category.

---

## Entity Definitions

### Category

**Purpose**: Classify transactions into meaningful groups for analysis and reporting.

**Attributes**:

| Field       | Type                        | Constraints                    | Description                                                 |
| ----------- | --------------------------- | ------------------------------ | ----------------------------------------------------------- |
| `id`        | String (UUID)               | Primary Key, Auto-generated    | Unique identifier                                           |
| `name`      | String                      | Not Null, Max 50 chars, Unique | Display name of category (e.g., "Food", "Salary")           |
| `type`      | Enum: `income` or `expense` | Not Null                       | Indicates if category is for income or expense transactions |
| `createdAt` | DateTime                    | Not Null, Auto-generated       | Timestamp when category was created                         |
| `updatedAt` | DateTime                    | Not Null, Auto-updated         | Timestamp when category was last modified                   |

**Validation Rules**:

- `name` must be 1-50 characters
- `name` must be unique (case-insensitive)
- `type` must be either "income" or "expense"
- Cannot delete category if it has associated transactions (enforce in application logic)

**Indexes**:

- Primary key index on `id` (automatic)
- Unique index on `name` (case-insensitive)

**Example Records**:

```json
[
  { "id": "uuid-1", "name": "Salary", "type": "income" },
  { "id": "uuid-2", "name": "Freelance", "type": "income" },
  { "id": "uuid-3", "name": "Food", "type": "expense" },
  { "id": "uuid-4", "name": "Transportation", "type": "expense" },
  { "id": "uuid-5", "name": "Entertainment", "type": "expense" }
]
```

---

### Transaction

**Purpose**: Record individual income or expense events with amount, date, and classification.

**Attributes**:

| Field         | Type                        | Constraints                 | Description                                  |
| ------------- | --------------------------- | --------------------------- | -------------------------------------------- |
| `id`          | String (UUID)               | Primary Key, Auto-generated | Unique identifier                            |
| `amount`      | Decimal(10,2)               | Not Null, Check > 0         | Transaction amount (always positive)         |
| `date`        | DateTime                    | Not Null, Index             | Date and time of transaction                 |
| `type`        | Enum: `income` or `expense` | Not Null                    | Transaction type                             |
| `description` | String                      | Optional, Max 255 chars     | Additional notes or memo                     |
| `categoryId`  | String (UUID)               | Foreign Key, Not Null       | Reference to Category                        |
| `createdAt`   | DateTime                    | Not Null, Auto-generated    | Timestamp when transaction was created       |
| `updatedAt`   | DateTime                    | Not Null, Auto-updated      | Timestamp when transaction was last modified |

**Validation Rules**:

- `amount` must be greater than 0
- `amount` precision: 10 digits total, 2 decimal places (max: 99,999,999.99)
- `date` must be a valid date (can be past or future)
- `type` must match the category's type (enforced in application logic)
- `description` maximum 255 characters (optional)
- `categoryId` must reference an existing category

**Relationships**:

- `category`: Many-to-one relationship with Category (via `categoryId`)
  - On category delete: Prevent deletion if transactions exist (application logic)
  - On category update: Changes cascade to transaction queries

**Indexes**:

- Primary key index on `id` (automatic)
- Foreign key index on `categoryId` (automatic)
- Index on `date` for date range queries
- Index on `type` for filtering by income/expense
- Composite index on `(date, categoryId)` for dashboard queries

**Example Records**:

```json
[
  {
    "id": "uuid-101",
    "amount": 5000.0,
    "date": "2026-01-15T00:00:00Z",
    "type": "income",
    "description": "January salary",
    "categoryId": "uuid-1"
  },
  {
    "id": "uuid-102",
    "amount": 25.5,
    "date": "2026-01-16T12:30:00Z",
    "type": "expense",
    "description": "Lunch at cafe",
    "categoryId": "uuid-3"
  },
  {
    "id": "uuid-103",
    "amount": 15.0,
    "date": "2026-01-16T18:00:00Z",
    "type": "expense",
    "description": "Bus ticket",
    "categoryId": "uuid-4"
  }
]
```

---

## Prisma Schema

**File**: `prisma/schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum TransactionType {
  income
  expense
}

model Category {
  id           String            @id @default(uuid())
  name         String            @unique @db.VarChar(50)
  type         TransactionType
  createdAt    DateTime          @default(now())
  updatedAt    DateTime          @updatedAt
  transactions Transaction[]

  @@map("categories")
}

model Transaction {
  id          String          @id @default(uuid())
  amount      Decimal         @db.Decimal(10, 2)
  date        DateTime
  type        TransactionType
  description String?         @db.VarChar(255)
  categoryId  String          @map("category_id")
  category    Category        @relation(fields: [categoryId], references: [id])
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt

  @@index([date])
  @@index([type])
  @@index([categoryId])
  @@index([date, categoryId])
  @@map("transactions")
}
```

---

## TypeScript Type Definitions

**File**: `lib/types/index.ts`

```typescript
import { Category, Transaction, TransactionType } from "@prisma/client";

// Re-export Prisma types
export type { Category, Transaction, TransactionType };

// Extended types for forms and API
export type TransactionFormData = {
  amount: number;
  date: Date;
  type: TransactionType;
  description?: string;
  categoryId: string;
};

export type CategoryFormData = {
  name: string;
  type: TransactionType;
};

// Types for API responses
export type TransactionWithCategory = Transaction & {
  category: Category;
};

// Dashboard aggregation types
export type PeriodType = "daily" | "weekly" | "monthly";

export type DashboardSummary = {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  period: PeriodType;
  startDate: Date;
  endDate: Date;
};

export type CategoryBreakdown = {
  categoryId: string;
  categoryName: string;
  categoryType: TransactionType;
  total: number;
  transactionCount: number;
};

export type PeriodData = {
  period: string; // "2026-01-15" for daily, "2026-W03" for weekly, "2026-01" for monthly
  income: number;
  expense: number;
  net: number;
};

// Filter types
export type TransactionFilters = {
  startDate?: Date;
  endDate?: Date;
  categoryId?: string;
  type?: TransactionType;
  searchTerm?: string;
};
```

---

## Zod Validation Schemas

**File**: `lib/utils/validators.ts`

```typescript
import { z } from "zod";

// Transaction validation
export const transactionSchema = z.object({
  amount: z
    .number({ required_error: "Amount is required" })
    .positive("Amount must be greater than 0")
    .max(99999999.99, "Amount exceeds maximum allowed value"),
  date: z.date({ required_error: "Date is required" }),
  type: z.enum(["income", "expense"], {
    required_error: "Type is required",
  }),
  description: z
    .string()
    .max(255, "Description must be 255 characters or less")
    .optional(),
  categoryId: z
    .string({ required_error: "Category is required" })
    .uuid("Invalid category"),
});

export const transactionUpdateSchema = transactionSchema.extend({
  id: z.string().uuid(),
});

// Category validation
export const categorySchema = z.object({
  name: z
    .string({ required_error: "Category name is required" })
    .min(1, "Category name must not be empty")
    .max(50, "Category name must be 50 characters or less")
    .trim(),
  type: z.enum(["income", "expense"], {
    required_error: "Type is required",
  }),
});

export const categoryUpdateSchema = categorySchema.extend({
  id: z.string().uuid(),
});

// Filter validation
export const transactionFiltersSchema = z.object({
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  categoryId: z.string().uuid().optional(),
  type: z.enum(["income", "expense"]).optional(),
  searchTerm: z.string().max(100).optional(),
});

// CSV export validation
export const exportParamsSchema = z.object({
  format: z.literal("csv"),
  filters: transactionFiltersSchema.optional(),
});

// Validation helper types
export type TransactionInput = z.infer<typeof transactionSchema>;
export type TransactionUpdateInput = z.infer<typeof transactionUpdateSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type CategoryUpdateInput = z.infer<typeof categoryUpdateSchema>;
export type TransactionFiltersInput = z.infer<typeof transactionFiltersSchema>;
```

---

## Database Queries & Aggregations

### Common Queries

**1. Get all transactions with category**:

```typescript
const transactions = await prisma.transaction.findMany({
  include: {
    category: true,
  },
  orderBy: {
    date: "desc",
  },
});
```

**2. Get transactions with filters**:

```typescript
const transactions = await prisma.transaction.findMany({
  where: {
    date: {
      gte: startDate,
      lte: endDate,
    },
    categoryId: categoryId, // optional
    type: type, // optional
    description: {
      contains: searchTerm, // optional
      mode: "insensitive",
    },
  },
  include: {
    category: true,
  },
  orderBy: {
    date: "desc",
  },
});
```

**3. Dashboard summary**:

```typescript
const summary = await prisma.transaction.groupBy({
  by: ["type"],
  where: {
    date: {
      gte: startDate,
      lte: endDate,
    },
  },
  _sum: {
    amount: true,
  },
});

// Transform into { totalIncome, totalExpense, netBalance }
```

**4. Category breakdown**:

```typescript
const breakdown = await prisma.transaction.groupBy({
  by: ["categoryId", "type"],
  where: {
    date: {
      gte: startDate,
      lte: endDate,
    },
  },
  _sum: {
    amount: true,
  },
  _count: {
    id: true,
  },
});

// Join with category names
```

**5. Period aggregation** (daily/weekly/monthly):

```typescript
// Use raw SQL or group in application code
// PostgreSQL date_trunc function for efficient grouping
const result = await prisma.$queryRaw`
  SELECT 
    DATE_TRUNC('day', date) as period,
    type,
    SUM(amount) as total
  FROM transactions
  WHERE date >= ${startDate} AND date <= ${endDate}
  GROUP BY DATE_TRUNC('day', date), type
  ORDER BY period
`;
```

---

## State Transitions

### Transaction Lifecycle

```
[New] --create--> [Active] --update--> [Active] --delete--> [Deleted]
                     │
                     └──> [Exported to CSV]
```

**States**:

- **New**: Form being filled out (not persisted)
- **Active**: Saved in database, appears in lists and reports
- **Deleted**: Removed from database (hard delete, no soft delete for this version)

### Category Lifecycle

```
[New] --create--> [Active] --update--> [Active] --delete--> [Deleted]
                     │                              │
                     │                              └──> [Error if has transactions]
                     └──> [Associated with transactions]
```

**States**:

- **New**: Form being filled out (not persisted)
- **Active**: Saved in database, available for transaction assignment
- **Deleted**: Removed from database only if no transactions reference it

---

## Data Migration Strategy

### Initial Seed Data

**Purpose**: Provide default categories for new users

**Seed Categories**:

```typescript
// prisma/seed.ts
const defaultCategories = [
  // Income categories
  { name: "Salary", type: "income" },
  { name: "Freelance", type: "income" },
  { name: "Investment", type: "income" },
  { name: "Other Income", type: "income" },

  // Expense categories
  { name: "Food & Dining", type: "expense" },
  { name: "Transportation", type: "expense" },
  { name: "Shopping", type: "expense" },
  { name: "Entertainment", type: "expense" },
  { name: "Bills & Utilities", type: "expense" },
  { name: "Healthcare", type: "expense" },
  { name: "Education", type: "expense" },
  { name: "Other Expense", type: "expense" },
];
```

### Migration Process

1. **Initial migration**: Create tables with schema
2. **Seed migration**: Insert default categories
3. **Future migrations**: Use Prisma migrate for schema changes

---

## Data Integrity Rules

### Database Level

- Primary keys ensure unique identifiers
- Foreign keys enforce referential integrity
- Check constraints ensure amount > 0
- Not null constraints prevent missing required data
- Unique constraint on category name prevents duplicates

### Application Level

- Transaction type must match category type
- Category cannot be deleted if transactions exist
- Date validation (valid date format)
- Amount validation (positive, within range)
- Description length validation

### Audit Trail

**Current version**: No audit trail (update overwrites data)

**Future enhancement**: Could add audit fields:

- `deletedAt` for soft deletes
- Separate audit table for change history

---

## Performance Optimization

### Database Indexes

Already defined in schema:

- `transactions(date)` - for date range queries
- `transactions(type)` - for income/expense filtering
- `transactions(categoryId)` - for category filtering
- `transactions(date, categoryId)` - composite for dashboard queries

### Query Optimization

- Use `select` to fetch only needed fields
- Use `include` sparingly (only when category data needed)
- Use aggregation queries instead of fetching all and computing in memory
- Use database-level date functions for period grouping
- Implement pagination for large result sets (>100 transactions)

### Caching Strategy

- Cache category list (changes infrequently)
- No caching for transaction data (needs to be current)
- Cache dashboard aggregations for current period (short TTL)

---

## Summary

This data model defines:

- **2 entities**: Category and Transaction
- **1:N relationship**: Category has many Transactions
- **Validation**: Zod schemas for runtime validation
- **Indexes**: Optimized for common query patterns
- **Type safety**: TypeScript types generated from Prisma schema

The model supports all functional requirements from the spec:

- ✅ FR-001 to FR-006: Transaction and category CRUD
- ✅ FR-007 to FR-009: Dashboard aggregations
- ✅ FR-010 to FR-013: Filtering and search
- ✅ FR-014 to FR-016: CSV export
- ✅ FR-017 to FR-020: Validation and persistence

Ready to proceed with API contract definition.
