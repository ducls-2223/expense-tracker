# Research & Technology Decisions: Expense Tracker

**Phase**: 0 - Research & Outline  
**Date**: January 29, 2026  
**Purpose**: Document technology choices, best practices, and architectural decisions

---

## Technology Stack Decisions

### 1. Frontend Framework: Next.js 14+ with App Router

**Decision**: Use Next.js 14+ with the App Router (React 19)

**Rationale**:

- **Full-stack capability**: Combines frontend and backend in a single codebase, simplifying deployment
- **Server Components**: Enable better performance by rendering components on the server, reducing client-side JavaScript
- **App Router**: Modern routing with layouts, nested routes, and streaming support
- **API Routes**: Built-in API endpoint creation for CSV export and health checks
- **TypeScript support**: First-class TypeScript integration
- **Optimizations**: Automatic code splitting, image optimization, and font optimization

**Alternatives Considered**:

- **Create React App**: Rejected because it lacks server-side capabilities and requires separate backend
- **Vite + React**: Rejected because it would require additional setup for API routes and server-side logic
- **Remix**: Similar to Next.js but less mature ecosystem and fewer examples for our use case

**Best Practices**:

- Use Server Components by default, Client Components only when needed (interactivity, hooks, browser APIs)
- Leverage Server Actions for mutations (create, update, delete) instead of traditional API routes
- Implement proper loading and error boundaries
- Use Next.js Image component for optimized images
- Follow App Router conventions for file-based routing

---

### 2. UI Framework: Shadcn UI + TailwindCSS

**Decision**: Use Shadcn UI components with TailwindCSS for styling

**Rationale**:

- **Copy-paste components**: No runtime dependency, full control over component code
- **Accessibility built-in**: Components follow WAI-ARIA guidelines
- **Radix UI primitives**: Built on robust, accessible primitives
- **Customizable**: Easy to modify components to match design needs
- **TailwindCSS integration**: Seamless utility-first styling
- **TypeScript support**: All components fully typed

**Alternatives Considered**:

- **Material UI**: Rejected due to large bundle size and opinionated design
- **Chakra UI**: Rejected because Shadcn offers more control and smaller bundle
- **Headless UI**: Considered but Shadcn provides more complete component set

**Best Practices**:

- Install only needed components to minimize bundle size
- Customize theme in `tailwind.config.ts` for consistent design
- Use Shadcn's form components with React Hook Form integration
- Follow mobile-first responsive design approach
- Use CSS custom properties for theme colors

**Key Components for This Project**:

- Form elements: Input, Select, Textarea, Button
- Layout: Card, Dialog, Sheet (mobile drawer)
- Feedback: Toast, Alert
- Data display: Table, Badge
- Navigation: Tabs for period selection

---

### 3. Database: PostgreSQL with Prisma ORM

**Decision**: PostgreSQL 16+ database with Prisma ORM

**Rationale**:

- **Relational data**: Transactions and categories have clear relationships
- **ACID compliance**: Ensures data integrity for financial transactions
- **Mature ecosystem**: Well-tested, reliable, and widely supported
- **Docker support**: Easy to containerize for development and deployment
- **Prisma ORM**: Type-safe database client with excellent TypeScript integration
- **Migrations**: Automatic migration generation and tracking

**Alternatives Considered**:

- **SQLite**: Rejected because it's not suitable for production web apps (concurrent access limitations)
- **MongoDB**: Rejected because relational data model is more appropriate for this use case
- **MySQL**: Viable alternative, but PostgreSQL has better JSON support and advanced features

**Best Practices**:

- Use Prisma migrations for schema changes
- Define strict schema with validation constraints
- Use database-level constraints (NOT NULL, CHECK, UNIQUE)
- Index frequently queried columns (date, categoryId, type)
- Use Prisma's connection pooling for performance
- Implement soft deletes if audit trail is needed

**Prisma Features to Leverage**:

- Generated TypeScript types from schema
- Relation queries with `include`
- Transaction support with `$transaction`
- Query batching with `findMany`
- Middleware for logging or soft deletes

---

### 4. Testing: Vitest + React Testing Library + TDD

**Decision**: Vitest for unit tests with React Testing Library, following TDD (RED-GREEN-REFACTOR)

**Rationale**:

- **Vitest**: Fast, modern testing framework compatible with Vite and Jest APIs
- **React Testing Library**: Tests component behavior from user perspective
- **TDD workflow**: Write failing test (RED) → Make it pass (GREEN) → Refactor code (REFACTOR)
- **TypeScript support**: Full type safety in tests
- **Fast feedback**: HMR-like experience for tests

**Alternatives Considered**:

- **Jest**: Rejected because Vitest is faster and has better ESM support
- **Cypress**: Considered for E2E but out of scope for unit testing
- **Testing Library alternatives**: None better for React component testing

**Best Practices - TDD Workflow**:

**RED Phase**:

1. Write a failing test that describes expected behavior
2. Test should fail with clear error message
3. Don't write implementation code yet

**GREEN Phase**:

1. Write minimal code to make test pass
2. Focus on making it work, not making it perfect
3. Run test to confirm it passes

**REFACTOR Phase**:

1. Improve code quality without changing behavior
2. Run tests to ensure no regressions
3. Extract duplicated code, improve naming, optimize

**Testing Strategy**:

- **Unit tests**: Test individual components, hooks, and utility functions
- **Integration tests**: Test feature flows (create transaction → view in list)
- **Avoid**: Testing implementation details (state values, internal functions)
- **Focus on**: User interactions, rendered output, accessibility

**Test Structure**:

```typescript
describe('TransactionForm', () => {
  // RED: Write failing test
  it('should display validation error for negative amount', async () => {
    render(<TransactionForm />)
    const amountInput = screen.getByLabelText(/amount/i)
    await userEvent.type(amountInput, '-100')

    const submitButton = screen.getByRole('button', { name: /save/i })
    await userEvent.click(submitButton)

    expect(screen.getByText(/amount must be positive/i)).toBeInTheDocument()
  })

  // GREEN: Implement validation in component
  // REFACTOR: Extract validation to reusable schema
})
```

---

### 5. Validation: Zod

**Decision**: Use Zod for schema validation and type inference

**Rationale**:

- **Type inference**: Generate TypeScript types from schemas
- **Runtime validation**: Ensure data integrity at runtime
- **Composable**: Build complex schemas from simple ones
- **Error messages**: Customizable, user-friendly error messages
- **Integration**: Works seamlessly with React Hook Form and Next.js Server Actions

**Alternatives Considered**:

- **Yup**: Rejected because Zod has better TypeScript integration
- **Joi**: Rejected because it's designed for Node.js, less suitable for browser

**Best Practices**:

- Define schemas in `lib/utils/validators.ts`
- Share schemas between client and server
- Use `.safeParse()` for validation that might fail
- Custom error messages for user-facing forms
- Refine schemas with custom validation logic

**Example Schemas for This Project**:

```typescript
// Transaction schema
const transactionSchema = z.object({
  amount: z.number().positive("Amount must be positive"),
  date: z.date(),
  type: z.enum(["income", "expense"]),
  categoryId: z.string().uuid(),
  description: z.string().optional(),
});

// Category schema
const categorySchema = z.object({
  name: z.string().min(1).max(50),
  type: z.enum(["income", "expense"]),
});
```

---

### 6. Date Handling: date-fns

**Decision**: Use date-fns for date manipulation and formatting

**Rationale**:

- **Tree-shakeable**: Import only functions you need
- **Immutable**: All functions are pure and don't mutate dates
- **TypeScript support**: Full type definitions
- **Locale support**: Easy internationalization if needed
- **Small bundle size**: Smaller than Moment.js

**Alternatives Considered**:

- **Moment.js**: Rejected due to large bundle size and mutable API
- **Day.js**: Viable alternative, but date-fns has better TypeScript support
- **Native Date API**: Too low-level and inconsistent across browsers

**Best Practices**:

- Use `format()` for display formatting
- Use `startOfDay()`, `startOfWeek()`, `startOfMonth()` for period calculations
- Use `isWithinInterval()` for date range filtering
- Use `parseISO()` for parsing ISO date strings from database

---

### 7. State Management Strategy

**Decision**: Minimal client-side state with Server Components and Server Actions

**Rationale**:

- **Server Components**: Fetch data on server, no client-side state needed
- **Server Actions**: Handle mutations without client-side state management libraries
- **React hooks**: `useState` for local UI state, `useContext` for shared filter state
- **URL state**: Store filter parameters in URL for shareability and persistence

**State Categories**:

**Server State (data from database)**:

- Transactions list
- Categories list
- Dashboard aggregations
- Handle with: Server Components + Server Actions

**UI State (client-only)**:

- Form inputs
- Modal open/closed
- Selected tab
- Handle with: `useState`

**Shared UI State (across components)**:

- Active filters (date range, category, type)
- Selected dashboard period (daily/weekly/monthly)
- Handle with: `useContext` or URL parameters

**Alternatives Considered**:

- **Redux Toolkit**: Rejected as overkill for this application size
- **Zustand**: Rejected because server state management is sufficient
- **React Query**: Considered but Next.js Server Actions provide similar benefits

---

### 8. CSV Export Strategy

**Decision**: Server-side CSV generation with streaming for large datasets

**Rationale**:

- **Security**: Validate permissions on server
- **Performance**: Generate CSV on server to avoid blocking UI
- **Scalability**: Stream large datasets without memory issues
- **Format consistency**: Ensure proper CSV formatting and encoding

**Implementation Approach**:

- API route: `app/api/transactions/export/route.ts`
- Accept filter parameters via query string
- Generate CSV using a library like `csv-stringify` or custom implementation
- Set proper headers for file download
- Stream response for large datasets

**Best Practices**:

- Include BOM (Byte Order Mark) for Excel compatibility
- Escape special characters properly
- Use UTF-8 encoding
- Include column headers
- Format dates and numbers according to locale

---

### 9. Docker Setup for PostgreSQL

**Decision**: Use Docker Compose for local PostgreSQL instance

**Rationale**:

- **Consistency**: Same database version across all environments
- **Isolation**: Database runs independently of host system
- **Easy setup**: Single command to start database
- **No local installation**: Developers don't need PostgreSQL installed

**Docker Compose Configuration**:

```yaml
version: "3.8"
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: expense_tracker
      POSTGRES_PASSWORD: dev_password
      POSTGRES_DB: expense_tracker
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

**Best Practices**:

- Use environment variables for configuration
- Persist data with Docker volumes
- Use Alpine images for smaller size
- Include health checks in docker-compose.yml

---

## Architecture Decisions

### Component Architecture

**Decision**: Feature-based component organization with clear separation of concerns

**Structure**:

```
components/
├── ui/              # Shadcn base components (presentation)
├── transactions/    # Transaction feature components
├── categories/      # Category feature components
└── dashboard/       # Dashboard feature components
```

**Separation of Concerns**:

- **Presentational components**: Pure UI, receive props, no business logic
- **Container components** (Server Components): Fetch data, handle business logic
- **Client components**: Handle user interactions, local state

---

### Data Flow Pattern

**Decision**: Server-first data flow with optimistic updates for mutations

**Pattern**:

1. **Read operations**: Server Components fetch data → Pass as props → Render
2. **Write operations**: Client Component → Server Action → Revalidate → Re-render
3. **Optimistic updates**: Update UI immediately → Server Action → Rollback if error

**Example Flow - Create Transaction**:

1. User fills form (Client Component with useState)
2. User submits → Server Action called
3. Optimistic: Add transaction to UI immediately
4. Server Action: Validate → Insert to DB → Revalidate path
5. If success: Keep optimistic update
6. If error: Rollback and show error message

---

### Error Handling Strategy

**Decision**: Layered error handling with user-friendly messages

**Layers**:

1. **Validation errors**: Caught by Zod, displayed in forms
2. **Database errors**: Caught in Server Actions, logged, user-friendly message shown
3. **Unexpected errors**: Error boundaries catch, display fallback UI
4. **Network errors**: Handled by retry logic or user notification

**Best Practices**:

- Never expose internal error details to users
- Log detailed errors for debugging
- Provide actionable error messages
- Use toast notifications for non-blocking errors
- Use error boundaries for critical errors

---

## Development Workflow

### TDD Workflow Summary

1. **Write test (RED)**:
   - Define expected behavior
   - Run test → Watch it fail
   - Commit: "test: add test for [feature]"

2. **Implement feature (GREEN)**:
   - Write minimal code to pass test
   - Run test → Watch it pass
   - Commit: "feat: implement [feature]"

3. **Refactor (REFACTOR)**:
   - Improve code quality
   - Run tests → Ensure all pass
   - Commit: "refactor: improve [aspect]"

### Git Workflow

- Branch: `001-expense-tracker` (already created)
- Commit messages: Follow conventional commits (feat, fix, test, refactor, docs)
- Small, focused commits
- Push frequently to avoid losing work

### Development Steps

1. **Setup environment**:
   - Initialize Next.js project
   - Install dependencies
   - Setup Prisma
   - Start Docker PostgreSQL
   - Run migrations

2. **Implement by priority**:
   - P1 features first (transactions, categories)
   - P2 features next (dashboard, filtering)
   - P3 features last (CSV export)

3. **TDD for each feature**:
   - Write test for smallest unit
   - Implement to pass test
   - Refactor
   - Repeat for next unit

---

## Performance Considerations

### Database Optimization

- **Indexes**: Add indexes on frequently queried columns
  - `transactions.date` for date range queries
  - `transactions.categoryId` for category filtering
  - `transactions.type` for type filtering

- **Query optimization**: Use Prisma's `select` to fetch only needed fields

- **Aggregations**: Let database handle aggregations (SUM, GROUP BY) instead of in-memory

### Frontend Optimization

- **Code splitting**: Lazy load dashboard charts
- **Memoization**: Use React.memo for transaction list items
- **Virtual scrolling**: Consider for lists >100 items
- **Debouncing**: Debounce search input (300ms)
- **Pagination**: Add pagination if transaction list exceeds 100 items

### Bundle Size

- **Shadcn components**: Install only needed components
- **date-fns**: Import only used functions
- **Tree shaking**: Ensure proper imports for tree shaking
- **Dynamic imports**: Use for heavy components (charts)

---

## Security Considerations

### Input Validation

- Validate all inputs on server with Zod
- Sanitize user inputs before database insertion
- Use parameterized queries (Prisma handles this)

### Database Security

- Use environment variables for connection strings
- Never commit `.env` files
- Use different credentials for dev/prod
- Implement database connection pooling

### Client-Side Security

- No sensitive data in client components
- Validate on both client and server
- Use HTTPS in production
- Implement CSRF protection (Next.js handles this)

---

## Summary

This research phase has established:

- **Technology stack**: Next.js 14+, TypeScript, PostgreSQL, Prisma, Shadcn UI, TailwindCSS
- **Testing approach**: TDD with Vitest and React Testing Library
- **Architecture**: Server-first with minimal client state
- **Development workflow**: RED-GREEN-REFACTOR cycle
- **Performance strategies**: Database indexes, code splitting, memoization
- **Security practices**: Server-side validation, environment variables, HTTPS

All technology choices align with the ReactJS constitution and support the TDD requirement. Ready to proceed to Phase 1: Design.
