# Expense Tracker

A modern expense tracking application built with Next.js 15, TypeScript, and PostgreSQL. Track your income and expenses, organize them by categories, visualize your financial data with interactive dashboards, and export your data to CSV.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-15.1.6-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![Tests](https://img.shields.io/badge/tests-98%20passing-success)

## ✨ Features

### 🎯 Core Features

- **📊 Transaction Management** (P1)
  - Create, read, update, and delete income/expense transactions
  - Track amount, date, type, category, and description
  - Real-time updates with optimistic UI
  - Form validation with Zod

- **🏷️ Category Organization** (P1)
  - Create custom categories for income and expenses
  - Pre-seeded default categories (Salary, Food, Transport, etc.)
  - Category assignment to transactions
  - Delete protection (cannot delete categories with transactions)

- **📈 Financial Dashboard** (P2)
  - View total income, expenses, and balance
  - Period selection: Daily, Weekly, Monthly views
  - Category breakdown with percentages
  - Visual progress bars for spending by category
  - Real-time data aggregation

- **🔍 Filtering & Search** (P2)
  - Filter by transaction type (income/expense)
  - Filter by category
  - Date range filtering
  - Search by description (debounced)
  - URL state persistence for filters

- **📥 CSV Export** (P3)
  - Export transactions to CSV format
  - Apply current filters to export
  - UTF-8 BOM for Excel compatibility
  - Auto-download with timestamped filename

### 🛠️ Technical Features

- Server-Side Rendering with Next.js App Router
- Server Actions for data mutations
- Optimistic Updates for instant UI feedback
- Type-Safe with TypeScript
- Database ORM with Prisma
- Testing with Vitest and React Testing Library (98 tests)
- UI Components with Shadcn UI
- Responsive Design with Tailwind CSS
- Toast Notifications with Sonner
- Error Boundaries for graceful error handling

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18.0.0
- pnpm >= 8.0.0
- Docker (for PostgreSQL)

### Installation

1. Clone the repository and install dependencies:

\`\`\`bash
pnpm install
\`\`\`

2. Start PostgreSQL database:

\`\`\`bash
docker-compose up -d
\`\`\`

3. Setup environment variables (create .env file):

\`\`\`env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/expense_tracker"
\`\`\`

4. Run database migrations and seed:

\`\`\`bash
pnpm prisma migrate dev
pnpm prisma db seed
\`\`\`

5. Start development server:

\`\`\`bash
pnpm dev
\`\`\`

Visit http://localhost:3000 🎉

## 🧪 Testing

\`\`\`bash
pnpm test              # Run tests in watch mode
pnpm test:run          # Run tests once
pnpm test:ui           # Run tests with UI
pnpm test:coverage     # Coverage report
\`\`\`

**Current Coverage**: 98 tests passing

## 🏗️ Tech Stack

- **Next.js 15** - React framework
- **TypeScript 5** - Type safety
- **PostgreSQL 16** - Database
- **Prisma 6** - ORM
- **Shadcn UI** - Component library
- **Tailwind CSS** - Styling
- **Vitest** - Testing
- **date-fns** - Date utilities

## 📁 Project Structure

\`\`\`
expense-tracker/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   ├── categories/        # Category pages
│   ├── dashboard/         # Dashboard page
│   └── transactions/      # Transaction pages
├── lib/
│   ├── actions/           # Server actions
│   └── utils/             # Utility functions
├── src/components/        # React components
├── prisma/                # Database schema & migrations
└── tests/                 # Unit tests
\`\`\`

## 🗄️ Database Commands

\`\`\`bash
pnpm prisma generate       # Generate Prisma Client
pnpm prisma migrate dev    # Create migration
pnpm prisma studio         # Database GUI
pnpm prisma db seed        # Seed database
\`\`\`

## 🔧 Available Scripts

\`\`\`bash
pnpm dev                   # Start dev server
pnpm build                 # Build for production
pnpm start                 # Start production server
pnpm lint                  # Run ESLint
pnpm test                  # Run tests
\`\`\`

## 📊 Usage Examples

### Create Transaction
1. Navigate to Transactions → New Transaction
2. Fill amount, type, category, date
3. Save

### View Dashboard
1. Go to Dashboard
2. Select period (Daily/Weekly/Monthly)
3. View income, expenses, balance, and category breakdown

### Export CSV
1. Go to Transactions
2. Apply filters (optional)
3. Click Export CSV
4. File downloads as transactions_YYYY-MM-DD.csv

## 🚢 Deployment

Build for production:

\`\`\`bash
pnpm build
\`\`\`

Recommended platforms:
- Vercel (easiest for Next.js)
- Railway (PostgreSQL + Next.js)
- Render
- Fly.io

## 📝 License

MIT License

---

**Built with ❤️ using Next.js 15 and TypeScript**
