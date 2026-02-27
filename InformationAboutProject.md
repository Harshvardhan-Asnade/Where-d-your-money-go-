# Information About Project

## 1) Project Snapshot

- **Project name (in UI):** Where Did My Money Go
- **Type:** Mobile-first personal finance web app (expense tracker + budgets + goals + analytics)
- **Frontend:** React + TypeScript + Vite + Tailwind + shadcn/ui + Framer Motion
- **Backend/Data:** Supabase (Auth + Postgres + RLS)
- **Core workflows:**
  - User authentication (email/password and Google OAuth)
  - Add/manage transactions (expense, income, loan)
  - Create monthly budgets and savings goals
  - Visualize spending trends
  - Manage custom categories and persons (for loans)

## 2) High-Level Architecture

### Application Shell

- Entry: `src/main.tsx`
- App composition: `src/App.tsx`
- Global providers stack:
  - `QueryClientProvider` (`@tanstack/react-query`)
  - `ErrorBoundary`
  - `AuthProvider`
  - `LanguageProvider`
  - `CurrencyProvider`
  - UI providers (`TooltipProvider`, toasts)

### Routing

- Router: `react-router-dom` (`BrowserRouter`)
- Routes:
  - `/auth` -> Auth page
  - `/` -> Protected `Index`
  - `/persons` -> Protected Persons management
  - `*` -> NotFound
- Protection model:
  - `ProtectedRoute` checks `session` from `AuthContext`
  - Redirects unauthenticated users to `/auth`

### Main Navigation Model

- `Index` uses local tab state (`expenses | buckets | trends | settings`)
- Internal tabs are rendered inside `/` route instead of separate URLs
- Bottom nav controls tab switching

## 3) Feature Modules

### 3.1 Auth (`src/pages/Auth.tsx`)

- Supports:
  - Sign up with email/password + `full_name` metadata
  - Sign in with email/password
  - Google OAuth via Supabase
- Post-login behavior:
  - Email/password sign-in navigates to `/`
  - OAuth redirects to `/`
- UX:
  - Animated dual-panel layout
  - Toast-based error/success handling

### 3.2 Expenses (`src/pages/ExpensesPage.tsx`)

- Data source: `api.getTransactions()` via React Query key `['transactions']`
- Supports:
  - Add transaction (opens modal)
  - Loan direction in add flow (`I Gave` / `I Took`)
  - Optional loan verification flag during add
  - Person selection with duplicate-safe add
  - Loan verification status (`Verified` / `Pending`) in transaction cards and detail view
  - Notification center for loan entries with read/unread + verify actions
  - Loan verification and notification-read state persisted in browser localStorage
  - Edit transaction (detail modal)
  - Delete transaction
  - Month/year filtering (local state)
  - CSV export for selected month
  - Web Share API fallback to file download
- Derived metrics:
  - Period income, period expense, net displayed in header
- UI composition:
  - `ExpenseHeader`
  - `TransactionList` (grouping by day with TODAY/YESTERDAY)
  - Floating action button

### 3.3 Buckets (`src/pages/BucketsPage.tsx`)

- Two tabs: `budgets` and `goals`
- Budgets:
  - CRUD via API
  - Per-budget spent computed asynchronously via `api.calculateBudgetSpent(category, month)`
  - Progress visualization and warning states
- Goals:
  - Create + list goals
  - Progress bar from `currentAmount / targetAmount`

### 3.4 Trends (`src/pages/TrendsPage.tsx`)

- Uses transactions query, then filters locally by:
  - Month mode
  - Custom windows (`last7days`, `last30days`, `last3months`, `last6months`, `thisyear`)
- Charts (`src/components/trends/SpendingCharts.tsx`):
  - Daily area chart
  - Category donut
  - Weekly bar chart
  - Top expenses by person
  - Insights panel (currently mostly static wording)

### 3.5 Settings (`src/pages/SettingsPage.tsx`)

- Account/profile card from auth metadata
- Preferences/actions:
  - Export all transactions CSV
  - Language switch (English/Hindi)
  - Currency switch (`INR/USD/EUR/GBP/JPY`)
  - Category management modal
  - Manage persons navigation (`/persons`)
  - Browser notifications permission toggle (daily reminders placeholder behavior)
  - Sign out
  - Delete account data (data wipe + sign out)

### 3.6 Persons (`src/pages/PersonsPage.tsx`)

- CRUD for persons used in loan transactions
- Add via modal
- Duplicate detection (case-insensitive) to prevent repeated names
- Delete with confirmation

## 4) State Management & Data Flow

### Client State

- Local component state for UI selections/modals/forms
- Contexts for cross-app settings:
  - `AuthContext` -> session/user/profile photo/display name
  - `LanguageContext` -> i18n lookup with localStorage persistence
  - `CurrencyContext` -> currency formatting + localStorage persistence

### Server State

- React Query for server-synced entities:
  - `transactions`, `goals`, `budgets`, `categories`, `persons`
- Mutations invalidate relevant query keys to refetch fresh data

### API Layer (`src/lib/api.ts`)

- Central wrapper over Supabase table calls:
  - Transactions CRUD
  - Goals CRUD (plus amount updates)
  - Budgets CRUD + spent calculation
  - Categories CRUD
  - Persons CRUD
  - Bulk user-data deletion

## 5) Data Model (Supabase)

From `supabase-schema.sql` and `src/types/supabase.ts`:

- `profiles` (mirrors `auth.users`)
- `transactions`
  - Includes `title`, `person`, `category`, `amount`, `date`, `type`
  - `type` constrained to `expense | income | loan`
- `goals`
- `budgets`
- `categories` (default + user custom)
- `persons`

### Security Model

- Row Level Security enabled on all key tables
- Policies enforce `auth.uid() = user_id` for user-owned data
- Categories allow reading defaults (`is_default = true`)
- Trigger `handle_new_user` creates profile row on auth signup

## 6) Styling & UI System

- Tailwind tokens in `src/index.css`
- Forest/mint design language with rounded, mobile-first components
- shadcn/ui base components + custom feature components
- Framer Motion used for:
  - Tab transitions
  - Modal animations
  - FAB/nav motion
  - Swipe-to-reveal transaction actions

## 7) Build, Tooling, Deployment

- Scripts (`package.json`): `dev`, `build`, `build:dev`, `lint`, `preview`
- Linting: ESLint + TS ESLint + React Hooks
- TypeScript config is intentionally loose in app config (`strict: false`, `noImplicitAny: false`)
- Vite config:
  - React SWC plugin
  - `lovable-tagger` in development
  - PWA via `vite-plugin-pwa`
- Vercel rewrite sends all routes to `index.html` for SPA routing

## 8) PWA Setup

- Vite PWA plugin configured with auto-update service worker
- Runtime caching includes Supabase domain via `NetworkFirst`
- Manifest exists in two places:
  - Plugin-generated config in `vite.config.ts`
  - Static `public/manifest.json`

## 9) Detailed Observations (Important)

### 9.1 Functional/Consistency Gaps

1. **Category source mismatch**
- Transaction add/edit/category selection UI uses `mockData` categories, not fetched DB categories.
- Settings modal can create/delete custom categories in DB, but transaction forms do not consume them.

2. **Hardcoded currency symbol in many views**
- `CurrencyContext` supports multiple currencies, but many components still render `₹` directly.
- Result: currency preference does not fully apply to UI calculations/displays.

3. **Loan editing still partially constrained**
- Loan type is now available in edit flow, but loan direction selector is still only in add flow.

4. **Budget preview in trends is placeholder**
- Trends header `budget` is always `null` in page logic.
- Budget card in charts draws a static 0% usage ring.

5. **Unused/legacy code artifacts**
- `src/App.css` appears to be default Vite template CSS and not aligned with current design system.
- `MonthPicker` and some imports/variables exist but are not wired into active flows.

### 9.2 Type/Schema Drift Risks

1. **Schema/type mismatch indicators**
- `supabase-schema.sql` for `budgets` does not define `emoji` / `updated_at`, but generated TS type includes them.
- Suggests schema and generated types may be out of sync.

2. **Loose typing in update path**
- `api.updateCategory` uses `as any` cast workaround.

### 9.3 Security/Operational Concerns

1. **Secrets hygiene issue**
- `.env` contains live Supabase URL and anon key in repository workspace.
- Anon key is not a server secret, but should still be treated carefully and typically excluded from committed sensitive environments.

2. **Notification reminders are non-persistent**
- Toggle requests permission and shows immediate notification, but does not schedule real recurring reminders.

## 10) Strengths of Current Codebase

- Clean separation of page-level features and reusable components
- Good adoption of React Query for async flows and cache invalidation
- Solid Supabase RLS-first access model
- Modern stack with PWA support and mobile-optimized interactions
- Thoughtful UX polish (animations, card system, swipe actions, guided empty states)

## 11) Recommended Improvement Roadmap

1. **Unify category system**
- Replace all `mockData` category usage in transaction forms/charts with API-driven categories.

2. **Complete currency abstraction**
- Replace hardcoded `₹` with `formatAmount()` everywhere monetary values are displayed.

3. **Tighten typing and schema synchronization**
- Regenerate Supabase types from current DB schema.
- Remove `any` casts and enable stricter TypeScript incrementally.

4. **Improve trends accuracy**
- Integrate actual budget totals into trends stats and ring usage.
- Make insights data-driven instead of static text.

5. **Clean dead code and polish UX edge cases**
- Remove or integrate unused components (`MonthPicker`, template CSS).
- Support loan type fully in edit modal.

6. **Harden production posture**
- Validate environment variable handling and deployment docs.
- Add test coverage for API wrappers and core calculation utilities.

## 12) Future Scope (What To Build Next)

### 12.1 Product Features

1. **Recurring transactions and subscriptions**
- Add recurring rules (daily/weekly/monthly) and automatic entry generation.
- Add subscription tracking with upcoming due-date alerts.

2. **Bill and payment reminders**
- Add reminder scheduling for rent, EMIs, utilities, and credit card payments.
- Support push notifications (web push + optional email fallback).

3. **Shared expenses and group tracking**
- Add shared wallets/groups for friends/family.
- Add split-by-equal/custom percentages and settlement tracking.

4. **Advanced goals**
- Add auto-allocation rules (e.g., 10% of income to goal).
- Add milestone notifications and expected completion date projections.

5. **Smart search and filters**
- Global transaction search by note/person/category/amount/date.
- Saved filter presets (e.g., “Loans this quarter”, “Food over limit”).

### 12.2 Analytics & Intelligence

1. **Real budget-vs-actual analytics**
- Replace placeholder budget ring with category/period-specific real budget usage.
- Add over-budget trend alerts and variance summaries.

2. **Cashflow forecasting**
- Forecast next 30/90 days from historical patterns + recurring entries.
- Show projected low-balance risk windows.

3. **Behavioral insights**
- Detect unusual spending spikes by category/person.
- Weekly summary cards with actionable suggestions.

4. **Custom dashboards**
- Let users pin preferred charts and KPIs on trends home.
- Support monthly review reports (downloadable PDF/CSV bundle).

### 12.3 Platform & Engineering

1. **Backend hardening**
- Move critical write paths to RPC/functions for stronger invariants.
- Add server-side validation for amount/type/category/person consistency.

2. **Type safety upgrades**
- Regenerate Supabase types from live schema and remove `any` casts.
- Gradually enable stricter TypeScript (`strictNullChecks`, `noImplicitAny`, etc.).

3. **Performance optimization**
- Add pagination/virtualization for very large transaction histories.
- Improve query keys and stale-time strategies to reduce redundant refetches.

4. **Testing and CI**
- Add unit tests for calculations and mappers.
- Add integration tests for auth and CRUD flows.
- Add CI pipeline for lint/typecheck/test/build.

### 12.4 Security, Compliance, and Reliability

1. **Security posture**
- Remove secrets from committed files and document `.env.example` workflow.
- Add CSP, security headers, and stricter dependency scanning.

2. **Auditability**
- Add change logs for critical data edits/deletes (especially financial records).
- Add soft-delete + restore window for accidental deletions.

3. **Backup/export strategy**
- Scheduled encrypted backups and one-click full data export/import.
- Data migration tooling for schema upgrades.

### 12.5 Scale and Ecosystem

1. **Bank/UPI integrations**
- Import statement files (CSV/OFX/PDF parse pipeline).
- Optional direct bank feed integration where available.

2. **Cross-platform packaging**
- Wrap as installable PWA + mobile app shell (Capacitor/React Native strategy).
- Offline-first queue for transaction create/update with sync reconciliation.

3. **Localization expansion**
- Add more locales and region-specific finance formats.
- Add translated category packs and localized onboarding templates.

## 13) Important Files Map

### Core App
- `src/main.tsx`
- `src/App.tsx`
- `src/pages/Index.tsx`

### Pages
- `src/pages/Auth.tsx`
- `src/pages/ExpensesPage.tsx`
- `src/pages/BucketsPage.tsx`
- `src/pages/TrendsPage.tsx`
- `src/pages/SettingsPage.tsx`
- `src/pages/PersonsPage.tsx`

### Data/Backend
- `src/lib/supabase.ts`
- `src/lib/api.ts`
- `supabase-schema.sql`
- `src/types/supabase.ts`
- `src/types/expense.ts`

### Contexts
- `src/context/AuthContext.tsx`
- `src/context/LanguageContext.tsx`
- `src/context/CurrencyContext.tsx`

### Config
- `package.json`
- `vite.config.ts`
- `tailwind.config.ts`
- `tsconfig*.json`
- `vercel.json`

---

This document reflects a deep pass over the current codebase and runtime wiring as present in the repository.
