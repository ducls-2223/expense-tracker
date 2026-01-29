# Quickstart Guide: Expense Tracker

**Phase**: 1 - Design  
**Date**: January 29, 2026  
**Purpose**: Setup instructions and development workflow for the expense tracker application

---

## Prerequisites

Before starting, ensure you have:

- **Node.js**: Version 18.17 or higher
- **npm** or **pnpm**: Package manager (pnpm recommended for faster installs)
- **Docker Desktop**: For running PostgreSQL
- **Git**: Version control
- **Code Editor**: VS Code recommended (with extensions below)

### Recommended VS Code Extensions

- ESLint
- Prettier
- Prisma
- Tailwind CSS IntelliSense
- TypeScript and JavaScript Language Features

---

## Initial Setup

### 1. Create Next.js Project

```bash
# Using pnpm (recommended)
pnpm create next-app@latest expense-tracker --typescript --tailwind --app --src-dir=false --import-alias="@/*"

# Or using npm
npm create next-app@latest expense-tracker --typescript --tailwind --app --src-dir=false --import-alias="@/*"

cd expense-tracker
```

**Configuration options**:

- ✅ TypeScript
- ✅ ESLint
- ✅ Tailwind CSS
- ✅ App Router
- ❌ src/ directory (use root-level app/)
- ✅ Import alias (@/\*)
- ❌ Customize default import alias

### 2. Install Dependencies

```bash
# Core dependencies
pnpm add @prisma/client zod date-fns

# Dev dependencies
pnpm add -D prisma @types/node

# Shadcn UI dependencies
pnpm add class-variance-authority clsx tailwind-merge lucide-react
pnpm add @radix-ui/react-dialog @radix-ui/react-select @radix-ui/react-label
pnpm add @radix-ui/react-slot @radix-ui/react-tabs

# Testing dependencies
pnpm add -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

### 3. Initialize Shadcn UI

```bash
# Initialize shadcn
pnpm dlx shadcn-ui@latest init

# When prompted, select:
# Style: Default
# Base color: Slate
# CSS variables: Yes
```

**Install required components**:

```bash
pnpm dlx shadcn-ui@latest add button input label select card dialog sheet toast alert tabs badge table
```

### 4. Setup PostgreSQL with Docker

Create `docker-compose.yml` in project root:

```yaml
version: "3.8"

services:
  postgres:
    image: postgres:16-alpine
    container_name: expense-tracker-db
    restart: always
    environment:
      POSTGRES_USER: expense_tracker
      POSTGRES_PASSWORD: dev_password
      POSTGRES_DB: expense_tracker
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U expense_tracker"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

Start the database:

```bash
docker-compose up -d
```

Verify it's running:

```bash
docker-compose ps
```

### 5. Initialize Prisma

```bash
# Initialize Prisma
pnpm prisma init
```

This creates:

- `prisma/schema.prisma` - Database schema
- `.env` - Environment variables

Update `.env`:

```env
DATABASE_URL="postgresql://expense_tracker:dev_password@localhost:5432/expense_tracker?schema=public"
```

### 6. Create Database Schema

Replace the content of `prisma/schema.prisma`:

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

### 7. Create and Run Migrations

```bash
# Create initial migration
pnpm prisma migrate dev --name init

# Generate Prisma Client
pnpm prisma generate
```

### 8. Seed Database with Default Categories

Create `prisma/seed.ts`:

```typescript
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Default income categories
  const incomeCategories = [
    { name: "Salary", type: "income" as const },
    { name: "Freelance", type: "income" as const },
    { name: "Investment", type: "income" as const },
    { name: "Other Income", type: "income" as const },
  ];

  // Default expense categories
  const expenseCategories = [
    { name: "Food & Dining", type: "expense" as const },
    { name: "Transportation", type: "expense" as const },
    { name: "Shopping", type: "expense" as const },
    { name: "Entertainment", type: "expense" as const },
    { name: "Bills & Utilities", type: "expense" as const },
    { name: "Healthcare", type: "expense" as const },
    { name: "Education", type: "expense" as const },
    { name: "Other Expense", type: "expense" as const },
  ];

  // Create all categories
  for (const category of [...incomeCategories, ...expenseCategories]) {
    await prisma.category.upsert({
      where: { name: category.name },
      update: {},
      create: category,
    });
  }

  console.log("Seeding completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

Add seed command to `package.json`:

```json
{
  "prisma": {
    "seed": "tsx prisma/seed.ts"
  }
}
```

Install tsx and run seed:

```bash
pnpm add -D tsx
pnpm prisma db seed
```

### 9. Setup Prisma Client Singleton

Create `lib/db/prisma.ts`:

```typescript
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

### 10. Setup Testing

Create `vitest.config.ts`:

```typescript
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./"),
    },
  },
});
```

Create `tests/setup.ts`:

```typescript
import "@testing-library/jest-dom";
```

Add test scripts to `package.json`:

```json
{
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:run": "vitest run"
  }
}
```

### 11. Update TypeScript Configuration

Update `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

---

## Project Structure

After setup, your project structure should look like:

```
expense-tracker/
├── app/                      # Next.js App Router
│   ├── layout.tsx
│   └── page.tsx
├── components/               # React components
│   └── ui/                  # Shadcn components
├── lib/
│   ├── db/
│   │   └── prisma.ts        # Prisma client
│   ├── actions/             # Server actions (to be created)
│   ├── hooks/               # Custom hooks (to be created)
│   ├── utils/               # Utility functions (to be created)
│   └── types/               # TypeScript types (to be created)
├── prisma/
│   ├── schema.prisma        # Database schema
│   ├── seed.ts              # Seed script
│   └── migrations/          # Migration history
├── tests/
│   ├── setup.ts             # Test setup
│   └── unit/                # Unit tests (to be created)
├── public/                   # Static assets
├── docker-compose.yml        # Docker configuration
├── .env                      # Environment variables
├── .env.example              # Environment template
├── .gitignore
├── next.config.js
├── package.json
├── pnpm-lock.yaml
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
└── vitest.config.ts
```

---

## Development Workflow

### Starting Development

```bash
# Start PostgreSQL (if not running)
docker-compose up -d

# Start development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Running Tests (TDD Workflow)

**RED-GREEN-REFACTOR Cycle**:

1. **RED Phase - Write Failing Test**:

```bash
# Run tests in watch mode
pnpm test

# Create a test file, e.g., tests/unit/components/transaction-form.test.tsx
# Write a test that describes expected behavior
# Watch it fail
```

2. **GREEN Phase - Make Test Pass**:

```bash
# Implement minimal code to make the test pass
# Tests automatically re-run in watch mode
# See the test turn green
```

3. **REFACTOR Phase - Improve Code**:

```bash
# Refactor code while keeping tests green
# Tests continue running to catch regressions
```

### Database Operations

```bash
# View database in Prisma Studio
pnpm prisma studio

# Create a new migration after schema changes
pnpm prisma migrate dev --name <migration-name>

# Reset database (WARNING: Deletes all data)
pnpm prisma migrate reset

# Generate Prisma Client after schema changes
pnpm prisma generate

# Seed database
pnpm prisma db seed
```

### Code Quality

```bash
# Run linter
pnpm lint

# Fix linting errors
pnpm lint --fix

# Format code (if Prettier is configured)
pnpm format
```

### Building for Production

```bash
# Create production build
pnpm build

# Start production server
pnpm start
```

---

## TDD Implementation Guide

### Step-by-Step Process

For each feature (e.g., "Create Transaction Form"):

#### 1. RED Phase - Write Test First

Create test file: `tests/unit/components/transactions/transaction-form.test.tsx`

```typescript
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TransactionForm } from '@/components/transactions/transaction-form'

describe('TransactionForm', () => {
  it('should render all required fields', () => {
    render(<TransactionForm />)

    expect(screen.getByLabelText(/amount/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/date/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/type/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/category/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument()
  })
})
```

Run test and watch it fail:

```bash
pnpm test
```

#### 2. GREEN Phase - Implement Component

Create component: `components/transactions/transaction-form.tsx`

```typescript
export function TransactionForm() {
  return (
    <form>
      <label htmlFor="amount">Amount</label>
      <input id="amount" type="number" />

      <label htmlFor="date">Date</label>
      <input id="date" type="date" />

      <label htmlFor="type">Type</label>
      <select id="type">
        <option value="income">Income</option>
        <option value="expense">Expense</option>
      </select>

      <label htmlFor="category">Category</label>
      <select id="category">
        <option value="">Select category</option>
      </select>

      <button type="submit">Save</button>
    </form>
  )
}
```

Watch test pass:

```bash
# Tests automatically re-run in watch mode
```

#### 3. REFACTOR Phase - Improve Code

Refactor to use Shadcn components:

```typescript
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'

export function TransactionForm() {
  return (
    <form className="space-y-4">
      <div>
        <Label htmlFor="amount">Amount</Label>
        <Input id="amount" type="number" step="0.01" />
      </div>

      {/* ... rest of form with Shadcn components */}

      <Button type="submit">Save</Button>
    </form>
  )
}
```

Ensure tests still pass after refactoring.

#### 4. Add More Tests

Continue RED-GREEN-REFACTOR for more behaviors:

- Validation tests
- Submission tests
- Error handling tests

---

## Common Commands Reference

```bash
# Development
pnpm dev                    # Start dev server
pnpm build                  # Build for production
pnpm start                  # Start production server
pnpm lint                   # Run ESLint

# Database
docker-compose up -d        # Start PostgreSQL
docker-compose down         # Stop PostgreSQL
pnpm prisma studio          # Open Prisma Studio
pnpm prisma migrate dev     # Create and apply migration
pnpm prisma db seed         # Seed database
pnpm prisma generate        # Generate Prisma Client

# Testing
pnpm test                   # Run tests in watch mode
pnpm test:run               # Run tests once
pnpm test:ui                # Open Vitest UI

# Shadcn
pnpm dlx shadcn-ui@latest add [component]  # Add new component
```

---

## Environment Variables

Create `.env.example` for reference:

```env
# Database
DATABASE_URL="postgresql://expense_tracker:dev_password@localhost:5432/expense_tracker?schema=public"

# Next.js
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

**Important**: Never commit `.env` to version control!

---

## Troubleshooting

### Database Connection Issues

```bash
# Check if PostgreSQL is running
docker-compose ps

# View PostgreSQL logs
docker-compose logs postgres

# Restart PostgreSQL
docker-compose restart postgres
```

### Prisma Client Errors

```bash
# Regenerate Prisma Client
pnpm prisma generate

# Reset and recreate database
pnpm prisma migrate reset
```

### Port Already in Use

```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or use different port
pnpm dev -- -p 3001
```

### TypeScript Errors

```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

---

## Next Steps

After completing this setup:

1. ✅ Verify development server runs: `pnpm dev`
2. ✅ Verify database connection: `pnpm prisma studio`
3. ✅ Verify tests run: `pnpm test`
4. ✅ Review project structure above
5. ✅ Commit initial setup: `git add . && git commit -m "chore: initial project setup"`

**Ready to start implementing features!**

Proceed to `/speckit.tasks` to generate the detailed implementation task breakdown, or start implementing features following the TDD workflow described above.

---

## Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Shadcn UI Documentation](https://ui.shadcn.com)
- [Vitest Documentation](https://vitest.dev)
- [React Testing Library](https://testing-library.com/react)
- [TailwindCSS Documentation](https://tailwindcss.com/docs)
