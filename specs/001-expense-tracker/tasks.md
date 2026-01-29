# Implementation Tasks: Expense Tracker

**Feature**: Expense Tracker  
**Branch**: `001-expense-tracker`  
**Generated**: January 29, 2026  
**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

---

## Overview

This document breaks down the implementation into discrete, testable tasks organized by user story. All tasks follow **TDD (Test-Driven Development)** with the RED-GREEN-REFACTOR cycle:

- **RED**: Write failing test first
- **GREEN**: Implement minimal code to pass test
- **REFACTOR**: Improve code quality while keeping tests green

**Total Tasks**: 87 tasks across 6 phases  
**Approach**: MVP-first, incremental delivery by user story  
**Test Strategy**: Unit tests before implementation for all components and logic

---

## Phase 1: Setup & Infrastructure (Foundation)

**Goal**: Initialize project, configure tools, setup database  
**Duration**: ~2-3 hours  
**Dependencies**: None  
**Test Strategy**: Verify setup with health checks

### Tasks

- [x] T001 Follow quickstart.md to create Next.js project with TypeScript, TailwindCSS, and App Router in /home/le.sy.duc@sun-asterisk.com/Study/kanban-board/expense-tracker/
- [x] T002 Install core dependencies: @prisma/client, zod, date-fns as per quickstart.md
- [x] T003 Install dev dependencies: prisma, vitest, @testing-library/react, @testing-library/user-event as per quickstart.md
- [x] T004 Initialize Shadcn UI and install required components (button, input, label, select, card, dialog, toast, tabs) as per quickstart.md
- [x] T005 Create docker-compose.yml for PostgreSQL 16 as specified in quickstart.md
- [x] T006 Start Docker PostgreSQL container and verify connection with `docker-compose ps`
- [x] T007 Initialize Prisma with `pnpm prisma init` and configure DATABASE_URL in .env
- [x] T008 Create prisma/schema.prisma with Category and Transaction models from data-model.md
- [x] T009 Run initial migration: `pnpm prisma migrate dev --name init`
- [x] T010 Create prisma/seed.ts with default categories from data-model.md
- [x] T011 Run seed script: `pnpm prisma db seed` and verify in Prisma Studio
- [x] T012 [P] Create lib/db/prisma.ts singleton as per quickstart.md
- [x] T013 [P] Setup Vitest configuration in vitest.config.ts as per quickstart.md
- [x] T014 [P] Create tests/setup.ts with @testing-library/jest-dom import
- [x] T015 [P] Update package.json with test scripts (test, test:ui, test:run)
- [x] T016 [P] Create lib/types/index.ts with base types from data-model.md
- [x] T017 [P] Create lib/utils/validators.ts with Zod schemas from data-model.md
- [x] T018 Verify all setup: run `pnpm dev`, `pnpm test`, `pnpm prisma studio`
- [x] T019 Create initial git commit: "chore: initial project setup"

---

## Phase 2: Foundational Layer (Blocking Prerequisites)

**Goal**: Build shared utilities, formatters, and base UI that all user stories need  
**Duration**: ~3-4 hours  
**Dependencies**: Phase 1 complete  
**Test Strategy**: Unit tests for all utility functions

### Tasks

- [x] T020 [P] RED: Write test for currency formatter in tests/unit/lib/utils/formatters.test.ts
- [x] T021 [P] GREEN: Implement formatCurrency() in lib/utils/formatters.ts
- [x] T022 [P] REFACTOR: Add locale support and edge cases to formatCurrency()
- [x] T023 [P] RED: Write test for date formatter in tests/unit/lib/utils/formatters.test.ts
- [x] T024 [P] GREEN: Implement formatDate() in lib/utils/formatters.ts using date-fns
- [x] T025 [P] REFACTOR: Add format options and timezone handling to formatDate()
- [x] T026 [P] RED: Write test for date range helpers in tests/unit/lib/utils/date-helpers.test.ts
- [x] T027 [P] GREEN: Implement getDateRange() functions (daily, weekly, monthly) in lib/utils/date-helpers.ts
- [x] T028 [P] REFACTOR: Extract common date logic and add JSDoc comments
- [x] T029 [P] RED: Write test for CSV export utility in tests/unit/lib/utils/csv-export.test.ts
- [x] T030 [P] GREEN: Implement generateCSV() in lib/utils/csv-export.ts with proper escaping
- [x] T031 [P] REFACTOR: Add BOM for Excel, handle special characters, optimize for large datasets
- [x] T032 Create app/layout.tsx root layout with Toaster provider from Shadcn
- [x] T033 Create app/page.tsx home page with redirect to /dashboard
- [x] T034 Update tailwind.config.ts with custom theme colors and fonts
- [x] T035 Create components/ui/loading.tsx spinner component for loading states
- [x] T036 Create components/ui/error-message.tsx for displaying errors
- [x] T037 Verify foundational layer: run all tests with `pnpm test:run`

---

## Phase 3: User Story 1 - Record Income and Expense Transactions (P1)

**Goal**: Complete transaction CRUD functionality  
**Story**: Record Income and Expense Transactions (Priority: P1)  
**Duration**: ~6-8 hours  
**Dependencies**: Phase 2 complete  
**Independent Test Criteria**: Create multiple transactions with different amounts, dates, and categories, verify all data is saved and displayed correctly

### Server Actions & Database Layer

- [x] T038 [US1] RED: Write test for createTransaction server action in tests/unit/lib/actions/transactions.test.ts
- [x] T039 [US1] GREEN: Implement createTransaction in lib/actions/transactions.ts with Zod validation
- [x] T040 [US1] REFACTOR: Add error handling, logging, and revalidatePath to createTransaction
- [x] T041 [US1] RED: Write test for updateTransaction server action in tests/unit/lib/actions/transactions.test.ts
- [x] T042 [US1] GREEN: Implement updateTransaction in lib/actions/transactions.ts
- [x] T043 [US1] REFACTOR: Extract common validation logic, add optimistic locking check
- [x] T044 [US1] RED: Write test for deleteTransaction server action in tests/unit/lib/actions/transactions.test.ts
- [x] T045 [US1] GREEN: Implement deleteTransaction in lib/actions/transactions.ts
- [x] T046 [US1] REFACTOR: Add soft delete option (future enhancement placeholder)
- [x] T047 [US1] RED: Write test for getTransactions with filters in tests/unit/lib/actions/transactions.test.ts
- [x] T048 [US1] GREEN: Implement getTransactions in lib/actions/transactions.ts with pagination
- [x] T049 [US1] REFACTOR: Optimize query with proper indexes, add search functionality
- [x] T050 [US1] RED: Write test for getTransactionById in tests/unit/lib/actions/transactions.test.ts
- [x] T051 [US1] GREEN: Implement getTransactionById in lib/actions/transactions.ts
- [x] T052 [US1] REFACTOR: Add include options for related data

### Transaction Form Component

- [x] T053 [P] [US1] RED: Write test for TransactionForm validation in tests/unit/components/transactions/transaction-form.test.tsx
- [x] T054 [P] [US1] GREEN: Create components/transactions/transaction-form.tsx with basic form fields
- [x] T055 [P] [US1] REFACTOR: Add Shadcn form components, proper TypeScript types, and accessibility
- [x] T056 [US1] RED: Write test for TransactionForm submission in tests/unit/components/transactions/transaction-form.test.tsx
- [x] T057 [US1] GREEN: Implement form submission with server action call
- [x] T058 [US1] REFACTOR: Add optimistic updates, loading states, and error handling with toast

### Transaction List & Display

- [x] T059 [P] [US1] RED: Write test for TransactionItem component in tests/unit/components/transactions/transaction-item.test.tsx
- [x] T060 [P] [US1] GREEN: Create components/transactions/transaction-item.tsx with display logic
- [x] T061 [P] [US1] REFACTOR: Add edit/delete buttons, use React.memo for performance
- [x] T062 [US1] RED: Write test for TransactionList with empty state in tests/unit/components/transactions/transaction-list.test.tsx
- [x] T063 [US1] GREEN: Create components/transactions/transaction-list.tsx with map over items
- [x] T064 [US1] REFACTOR: Add loading skeleton, empty state, and pagination support

### Transaction Pages (Routes)

- [x] T065 [US1] Create app/transactions/page.tsx with Server Component to fetch and display transactions
- [x] T066 [US1] Create app/transactions/new/page.tsx with TransactionForm for creating transactions
- [x] T067 [US1] Create app/transactions/[id]/edit/page.tsx with TransactionForm for editing
- [x] T068 [US1] Add navigation links between transaction pages
- [x] T069 [US1] RED: Write integration test for transaction create flow in tests/integration/transaction-flow.test.tsx
- [x] T070 [US1] GREEN: Verify full create flow works end-to-end
- [x] T071 [US1] REFACTOR: Add error boundaries and improve UX

---

## Phase 4: User Story 2 - Organize Transactions with Categories (P1)

**Goal**: Complete category CRUD functionality  
**Story**: Organize Transactions with Categories (Priority: P1)  
**Duration**: ~4-5 hours  
**Dependencies**: Phase 2 complete (can run in parallel with Phase 3)  
**Independent Test Criteria**: Create several categories, assign them to transactions, verify transactions are properly grouped by category

### Server Actions

- [x] T072 [P] [US2] RED: Write test for createCategory server action in tests/unit/lib/actions/categories.test.ts
- [x] T073 [P] [US2] GREEN: Implement createCategory in lib/actions/categories.ts with unique name validation
- [x] T074 [P] [US2] REFACTOR: Add duplicate checking, case-insensitive uniqueness
- [x] T075 [P] [US2] RED: Write test for updateCategory in tests/unit/lib/actions/categories.test.ts
- [x] T076 [P] [US2] GREEN: Implement updateCategory in lib/actions/categories.ts
- [x] T077 [P] [US2] REFACTOR: Handle name changes, validate type consistency with transactions
- [x] T078 [P] [US2] RED: Write test for deleteCategory with constraint check in tests/unit/lib/actions/categories.test.ts
- [x] T079 [P] [US2] GREEN: Implement deleteCategory with transaction count check in lib/actions/categories.ts
- [x] T080 [P] [US2] REFACTOR: Add user-friendly error messages for constraint violations
- [x] T081 [P] [US2] RED: Write test for getCategories grouped by type in tests/unit/lib/actions/categories.test.ts
- [x] T082 [P] [US2] GREEN: Implement getCategories in lib/actions/categories.ts
- [ ] T083 [P] [US2] REFACTOR: Add caching with React cache(), optimize query
- [x] T084 [P] [US2] RED: Write test for getCategoryById with transaction count in tests/unit/lib/actions/categories.test.ts
- [x] T085 [P] [US2] GREEN: Implement getCategoryById in lib/actions/categories.ts
- [ ] T086 [P] [US2] REFACTOR: Add aggregation for transaction statistics

### Category Components

- [ ] T087 [P] [US2] RED: Write test for CategoryForm in tests/unit/components/categories/category-form.test.tsx
- [x] T088 [P] [US2] GREEN: Create components/categories/category-form.tsx with name and type fields
- [x] T089 [P] [US2] REFACTOR: Add validation feedback, accessibility labels
- [ ] T090 [P] [US2] RED: Write test for CategoryBadge in tests/unit/components/categories/category-badge.test.tsx
- [x] T091 [P] [US2] GREEN: Create components/categories/category-badge.tsx for displaying categories
- [x] T092 [P] [US2] REFACTOR: Add color coding by type, icon support
- [ ] T093 [US2] RED: Write test for CategoryList with delete constraint in tests/unit/components/categories/category-list.test.tsx
- [x] T094 [US2] GREEN: Create components/categories/category-list.tsx with CRUD operations
- [x] T095 [US2] REFACTOR: Add confirmation dialogs, inline editing, transaction count display

### Category Pages

- [x] T096 [US2] Create app/categories/page.tsx with Server Component to fetch and display categories
- [x] T097 [US2] Create app/categories/new/page.tsx with CategoryForm
- [x] T098 [US2] Add edit functionality inline in CategoryList or separate route
- [ ] T099 [US2] RED: Write integration test for category flow in tests/integration/category-flow.test.tsx
- [ ] T100 [US2] GREEN: Verify full category CRUD works end-to-end
- [ ] T101 [US2] REFACTOR: Improve error handling for constraint violations

---

## Phase 5: User Story 3 - View Financial Dashboard (P2) & User Story 4 - Filter and Search (P2)

**Goal**: Implement dashboard with time periods and transaction filtering  
**Stories**: Dashboard (P2) + Filtering (P2)  
**Duration**: ~6-8 hours  
**Dependencies**: Phases 3 & 4 complete  
**Independent Test Criteria**: Create transactions across time periods, switch between daily/weekly/monthly views, apply filters and verify correct data

### Dashboard Server Actions

- [x] T102 [US3] RED: Write test for getDashboardSummary in tests/unit/lib/actions/dashboard.test.ts
- [x] T103 [US3] GREEN: Implement getDashboardSummary in lib/actions/dashboard.ts with income/expense/balance calculation
- [x] T104 [US3] REFACTOR: Optimize with database aggregation, add caching
- [x] T105 [US3] RED: Write test for getCategoryBreakdown in tests/unit/lib/actions/dashboard.test.ts
- [x] T106 [US3] GREEN: Implement getCategoryBreakdown in lib/actions/dashboard.ts
- [x] T107 [US3] REFACTOR: Add percentage calculations, sorting by total
- [x] T108 [US3] RED: Write test for getPeriodData in tests/unit/lib/actions/dashboard.test.ts
- [x] T109 [US3] GREEN: Implement getPeriodData with date_trunc for efficient grouping in lib/actions/dashboard.ts
- [x] T110 [US3] REFACTOR: Handle edge cases (no data, single period), format period strings

### Dashboard Hook

- [ ] T111 [US3] RED: Write test for useDashboard hook in tests/unit/lib/hooks/use-dashboard.test.ts
- [ ] T112 [US3] GREEN: Create lib/hooks/use-dashboard.ts to manage period selection and data fetching
- [ ] T113 [US3] REFACTOR: Add date range calculation, memoization with useMemo

### Dashboard Components

- [ ] T114 [P] [US3] RED: Write test for PeriodSelector in tests/unit/components/dashboard/period-selector.test.tsx
- [x] T115 [P] [US3] GREEN: Create components/dashboard/period-selector.tsx with tabs for daily/weekly/monthly
- [x] T116 [P] [US3] REFACTOR: Add keyboard navigation, proper ARIA labels
- [ ] T117 [P] [US3] RED: Write test for DashboardSummary in tests/unit/components/dashboard/dashboard-summary.test.tsx
- [x] T118 [P] [US3] GREEN: Create components/dashboard/dashboard-summary.tsx with income/expense/balance cards
- [x] T119 [P] [US3] REFACTOR: Add trend indicators, color coding, responsive layout
- [ ] T120 [P] [US3] RED: Write test for CategoryBreakdown in tests/unit/components/dashboard/category-breakdown.test.tsx
- [x] T121 [P] [US3] GREEN: Create components/dashboard/category-breakdown.tsx with category totals
- [x] T122 [P] [US3] REFACTOR: Add percentage bars, sorting options, click to filter
- [ ] T123 [US3] RED: Write test for DashboardChart (if implementing charts) in tests/unit/components/dashboard/dashboard-chart.test.tsx
- [ ] T124 [US3] GREEN: Create components/dashboard/dashboard-chart.tsx with basic visualization (optional)
- [ ] T125 [US3] REFACTOR: Add lazy loading, responsive sizing, accessibility

### Dashboard Page

- [x] T126 [US3] Create app/(dashboard)/layout.tsx with dashboard-specific layout
- [x] T127 [US3] Create app/(dashboard)/page.tsx with Server Component fetching dashboard data
- [x] T128 [US3] Integrate PeriodSelector, DashboardSummary, and CategoryBreakdown components
- [ ] T129 [US3] Add date range picker for custom periods (enhancement)
- [ ] T130 [US3] RED: Write integration test for dashboard in tests/integration/dashboard-flow.test.tsx
- [ ] T131 [US3] GREEN: Verify dashboard displays correct aggregated data
- [ ] T132 [US3] REFACTOR: Optimize performance for large datasets (>1000 transactions)

### Transaction Filters (User Story 4)

- [ ] T133 [P] [US4] RED: Write test for TransactionFilters component in tests/unit/components/transactions/transaction-filters.test.tsx
- [x] T134 [P] [US4] GREEN: Create components/transactions/transaction-filters.tsx with date, category, type filters
- [x] T135 [P] [US4] REFACTOR: Add URL state management, clear filters button, filter count badge
- [ ] T136 [US4] RED: Write test for search functionality in tests/unit/components/transactions/transaction-filters.test.tsx
- [x] T137 [US4] GREEN: Add search input to TransactionFilters with debounce
- [x] T138 [US4] REFACTOR: Optimize search performance, add search highlights
- [x] T139 [US4] Integrate TransactionFilters into app/transactions/page.tsx
- [x] T140 [US4] Update getTransactions server action call with filter parameters
- [x] T141 [US4] Add filter state persistence in URL query parameters
- [ ] T142 [US4] RED: Write test for filtered transaction list in tests/integration/transaction-flow.test.tsx
- [ ] T143 [US4] GREEN: Verify all filter combinations work correctly
- [ ] T144 [US4] REFACTOR: Add filter preset shortcuts (This Month, Last Week, etc.)

---

## Phase 6: User Story 5 - Export Transaction Data to CSV (P3)

**Goal**: Implement CSV export functionality  
**Story**: Export Transaction Data to CSV (Priority: P3)  
**Duration**: ~2-3 hours  
**Dependencies**: Phases 3, 4, 5 complete  
**Independent Test Criteria**: Create transactions, export to CSV, verify file contains all data in proper format

### CSV Export API Route

- [x] T145 [US5] RED: Write test for CSV export route in tests/unit/app/api/transactions/export/route.test.ts
- [x] T146 [US5] GREEN: Create app/api/transactions/export/route.ts with GET handler
- [x] T147 [US5] REFACTOR: Add proper headers, BOM for Excel, streaming for large datasets
- [x] T148 [US5] Implement filter parameter parsing from query string in export route
- [x] T149 [US5] Use getTransactions server action with filters to fetch data
- [x] T150 [US5] Use generateCSV() utility to create CSV content
- [x] T151 [US5] Add error handling for invalid parameters and database errors

### CSV Export UI

- [x] T152 [P] [US5] RED: Write test for export button in tests/unit/components/transactions/transaction-list.test.tsx
- [x] T153 [P] [US5] GREEN: Add export button to TransactionList component
- [x] T154 [P] [US5] REFACTOR: Add loading state, success/error toasts, download progress
- [x] T155 [US5] Implement client-side export trigger that calls API route with current filters
- [ ] T156 [US5] Add export options dialog (optional: date range, format selection)
- [ ] T157 [US5] RED: Write integration test for CSV export in tests/integration/transaction-flow.test.tsx
- [ ] T158 [US5] GREEN: Verify exported CSV has correct format and data
- [ ] T159 [US5] REFACTOR: Verify special character handling, test with large datasets

### Health Check API (Bonus)

- [ ] T160 [P] [US5] RED: Write test for health check route in tests/unit/app/api/health/route.test.ts
- [ ] T161 [P] [US5] GREEN: Create app/api/health/route.ts with database ping
- [ ] T162 [P] [US5] REFACTOR: Add detailed health status, version info

---

## Phase 7: Polish & Cross-Cutting Concerns (Final)

**Goal**: Add finishing touches, performance optimizations, and documentation  
**Duration**: ~3-4 hours  
**Dependencies**: All user story phases complete  
**Test Strategy**: End-to-end testing, performance testing, accessibility audit

### Performance Optimization

- [x] T163 Add React.memo to TransactionItem component in components/transactions/transaction-item.tsx
- [x] T164 Add useMemo for expensive computations in dashboard components
- [x] T165 Add useCallback for event handlers passed to child components
- [ ] T166 Implement lazy loading for DashboardChart with React.lazy and Suspense
- [ ] T167 Add database indexes verification (run EXPLAIN ANALYZE on slow queries)
- [ ] T168 Implement pagination for transaction list (limit 100 per page)
- [x] T169 Add loading skeletons for all async data fetches
- [ ] T170 Optimize bundle size: analyze with `pnpm build` and check bundle analyzer

### Error Handling & Edge Cases

- [x] T171 Create app/error.tsx error boundary for unhandled errors
- [x] T172 Create app/transactions/error.tsx for transaction-specific errors
- [x] T173 Create app/(dashboard)/error.tsx for dashboard errors
- [x] T174 Add error logging with console.error (or external service)
- [ ] T175 Handle edge case: Delete category with transactions (show reassignment UI)
- [ ] T176 Handle edge case: Future dates >1 year (add warning)
- [ ] T177 Handle edge case: Very large amounts (display in abbreviated format)
- [x] T178 Handle edge case: Empty states (no transactions, no categories)

### Accessibility & UX

- [ ] T179 Run accessibility audit with axe-core or Lighthouse
- [ ] T180 Add focus management for modals and dialogs
- [ ] T181 Add keyboard shortcuts for common actions (N for new transaction, etc.)
- [ ] T182 Verify all forms have proper labels and error announcements
- [ ] T183 Test with screen reader (NVDA or VoiceOver)
- [ ] T184 Add skip navigation links
- [ ] T185 Verify color contrast ratios meet WCAG AA standards

### Documentation & Testing

- [x] T186 Write README.md with project overview, setup instructions, and tech stack
- [x] T187 Document environment variables in .env.example
- [x] T188 Add JSDoc comments to all public functions and components
- [x] T189 Run full test suite and achieve >80% coverage: `pnpm test:run --coverage`
- [x] T190 Fix any failing tests or add tests for uncovered code
- [ ] T191 Run E2E test scenarios manually (or with Playwright if added)
- [x] T192 Create CHANGELOG.md with feature list and version history

### Deployment Preparation

- [x] T193 Test production build: `pnpm build && pnpm start`
- [ ] T194 Verify production environment variables are documented
- [ ] T195 Test with production PostgreSQL connection (if available)
- [ ] T196 Add Docker support for application (optional: Dockerfile for Next.js)
- [ ] T197 Configure proper security headers in next.config.js
- [ ] T198 Add rate limiting for API routes (optional enhancement)

### Final Validation

- [ ] T199 Run through all user stories manually and verify acceptance criteria
- [ ] T200 Verify all success criteria from spec.md are met
- [ ] T201 Run performance tests: Dashboard with 1000 transactions, CSV with 500 transactions
- [ ] T202 Create final git commit: "feat: complete expense tracker implementation"
- [ ] T203 Tag release: `git tag v1.0.0`

---

## Dependencies & Execution Order

### Critical Path (Must Complete in Order)

```
Phase 1 (Setup)
  ↓
Phase 2 (Foundation)
  ↓
Phase 3 (US1: Transactions) + Phase 4 (US2: Categories) [Can run in parallel]
  ↓
Phase 5 (US3: Dashboard + US4: Filters)
  ↓
Phase 6 (US5: CSV Export)
  ↓
Phase 7 (Polish)
```

### User Story Dependencies

- **US1 (Transactions)**: Depends on Phase 2 only
- **US2 (Categories)**: Depends on Phase 2 only (parallel with US1)
- **US3 (Dashboard)**: Depends on US1 and US2 complete
- **US4 (Filters)**: Depends on US1 and US2 complete (can be parallel with US3)
- **US5 (CSV Export)**: Depends on US1, US2, US3, US4 complete
- **Phase 7 (Polish)**: Depends on all user stories complete

### Parallel Execution Opportunities

**During Phase 2 (Foundation)**:

- Tasks T020-T031 can all run in parallel (different utility files)
- Tasks T032-T037 are sequential (UI setup)

**During Phase 3 (US1: Transactions)**:

- Tasks T053-T058 (Form component) can run parallel with T059-T064 (List component)
- Server actions (T038-T052) should complete before components

**During Phase 4 (US2: Categories)**:

- All tasks T072-T086 (server actions) can run in parallel
- Tasks T087-T095 (components) can run in parallel after actions complete

**Phase 3 & Phase 4 can run completely in parallel** if you have multiple developers or want to switch contexts.

**During Phase 5 (US3 & US4)**:

- Dashboard components (T114-T125) can be built in parallel
- Filter components (T133-T138) can be built in parallel with dashboard

---

## Implementation Strategy

### MVP Scope (Minimum Viable Product)

**Recommended MVP**: Complete through **Phase 5** (User Stories 1-4)

**MVP Includes**:

- ✅ Transaction CRUD (create, read, update, delete)
- ✅ Category management
- ✅ Dashboard with period views
- ✅ Filtering and search
- ❌ CSV Export (can be added later)
- ❌ Advanced polish features

**MVP Validation**: After Phase 5, you have a fully functional expense tracker that delivers core value to users.

### Incremental Delivery Plan

1. **Iteration 1** (Phase 1-2): Setup + Foundation → ~5-7 hours
   - Deliverable: Working environment, can run tests
2. **Iteration 2** (Phase 3-4): Core CRUD → ~10-13 hours
   - Deliverable: Can create, edit, delete transactions and categories
3. **Iteration 3** (Phase 5): Analytics → ~6-8 hours
   - Deliverable: Dashboard showing financial insights, filtering works
4. **Iteration 4** (Phase 6): Export → ~2-3 hours
   - Deliverable: Can export data to CSV
5. **Iteration 5** (Phase 7): Polish → ~3-4 hours
   - Deliverable: Production-ready application

**Total Estimated Time**: 26-35 hours for complete implementation

---

## TDD Workflow Example

### Example: Implementing Transaction Form (Tasks T053-T058)

#### RED Phase (T053)

```typescript
// tests/unit/components/transactions/transaction-form.test.tsx
describe('TransactionForm', () => {
  it('should display validation error for negative amount', async () => {
    render(<TransactionForm />)
    const amountInput = screen.getByLabelText(/amount/i)
    await userEvent.type(amountInput, '-100')

    const submitButton = screen.getByRole('button', { name: /save/i })
    await userEvent.click(submitButton)

    expect(screen.getByText(/amount must be positive/i)).toBeInTheDocument()
  })
})
```

Run: `pnpm test` → Test fails ❌ (component doesn't exist)

#### GREEN Phase (T054)

```typescript
// components/transactions/transaction-form.tsx
export function TransactionForm() {
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (Number(amount) < 0) {
      setError('Amount must be positive')
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="amount">Amount</label>
      <input id="amount" value={amount} onChange={e => setAmount(e.target.value)} />
      {error && <div>{error}</div>}
      <button type="submit">Save</button>
    </form>
  )
}
```

Run: `pnpm test` → Test passes ✅

#### REFACTOR Phase (T055)

```typescript
// components/transactions/transaction-form.tsx
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { transactionSchema } from '@/lib/utils/validators'

export function TransactionForm() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(transactionSchema)
  })

  const onSubmit = async (data) => {
    // Server action call
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="amount">Amount</Label>
        <Input
          id="amount"
          type="number"
          step="0.01"
          {...register('amount', { valueAsNumber: true })}
          aria-invalid={errors.amount ? 'true' : 'false'}
        />
        {errors.amount && (
          <p className="text-sm text-red-600" role="alert">
            {errors.amount.message}
          </p>
        )}
      </div>
      {/* More fields... */}
      <Button type="submit">Save</Button>
    </form>
  )
}
```

Run: `pnpm test` → Test still passes ✅ (refactored without breaking)

---

## Testing Checklist

### Unit Test Coverage

- [ ] All utility functions (formatters, validators, helpers)
- [ ] All server actions (transactions, categories, dashboard)
- [ ] All React components (forms, lists, dashboard)
- [ ] All custom hooks

### Integration Test Coverage

- [ ] Transaction CRUD flow (create → list → edit → delete)
- [ ] Category management flow (create → assign → edit → delete)
- [ ] Dashboard data aggregation (across periods)
- [ ] Filter application (multiple filters combined)
- [ ] CSV export with filters

### Manual Test Scenarios

1. Create income transaction, verify appears in list and dashboard
2. Create expense transaction, verify balance calculation correct
3. Edit transaction, verify changes reflected everywhere
4. Delete transaction, verify removed from all views
5. Create category, assign to transaction, verify association
6. Edit category name, verify transactions reflect new name
7. Try to delete category with transactions, verify error message
8. Switch dashboard periods (daily → weekly → monthly), verify data aggregates correctly
9. Apply multiple filters simultaneously, verify correct results
10. Export filtered transactions, verify CSV format correct
11. Test responsive design on mobile (320px width)
12. Test keyboard navigation through forms
13. Test with large dataset (1000+ transactions)

---

## Progress Tracking

### Phase Completion Checklist

- [x] **Phase 1: Setup** (19 tasks) - ~2-3 hours
- [x] **Phase 2: Foundation** (18 tasks) - ~3-4 hours
- [ ] **Phase 3: US1 Transactions** (34 tasks) - ~6-8 hours
- [ ] **Phase 4: US2 Categories** (30 tasks) - ~4-5 hours
- [ ] **Phase 5: US3 Dashboard + US4 Filters** (43 tasks) - ~6-8 hours
- [ ] **Phase 6: US5 CSV Export** (18 tasks) - ~2-3 hours
- [ ] **Phase 7: Polish** (41 tasks) - ~3-4 hours

### User Story Completion Checklist

- [ ] **US1: Record Transactions** (P1) - Delivers core value
- [ ] **US2: Organize with Categories** (P1) - Enables analysis
- [ ] **US3: View Dashboard** (P2) - Provides insights
- [ ] **US4: Filter and Search** (P2) - Improves usability
- [ ] **US5: Export CSV** (P3) - Adds flexibility

---

## Notes & Best Practices

### TDD Reminders

- ✅ **Always write test first** (RED phase)
- ✅ **Write minimal code to pass** (GREEN phase)
- ✅ **Improve code quality** (REFACTOR phase)
- ✅ **Run tests frequently** (keep them green)
- ✅ **One test at a time** (focus)

### Git Commit Strategy

- Commit after each GREEN phase: `test: add test for [feature]`
- Commit after each GREEN phase: `feat: implement [feature]`
- Commit after REFACTOR phase: `refactor: improve [aspect]`
- Use conventional commits format
- Keep commits small and focused

### Code Review Checkpoints

Suggested review points:

1. After Phase 2 (Foundation ready)
2. After Phase 3 (Transactions work)
3. After Phase 4 (Categories work)
4. After Phase 5 (Dashboard complete - MVP)
5. After Phase 7 (Full feature complete)

---

## Summary

- **Total Tasks**: 203 tasks across 7 phases
- **Organized by**: User stories with TDD approach
- **MVP Scope**: Phases 1-5 (User Stories 1-4) = ~26-32 hours
- **Full Scope**: All phases = ~26-35 hours
- **Parallel Opportunities**: Phases 3 & 4 can run in parallel, multiple tasks within phases
- **Testing**: Unit tests before implementation for every component and function
- **Delivery**: Incremental by user story, each story independently testable

**Ready to start implementation!** Begin with Phase 1 (Setup) following the quickstart.md guide.
