# Changelog — NexaPilot UI

## [1.0.0] — 2026-12-03

### Initial Commercial Release
- **App Shell & Navigation**: Collapsible desktop sidebar, mobile slide-over drawer, contextual breadcrumb header, global `⌘K` workspace search modal, notification dropdown, and user profile menu.
- **Theme System**: Light, Dark, and System color modes with `@custom-variant dark` Tailwind v4 wiring, 4 accent color presets (`Cobalt`, `Indigo`, `Emerald`, `Slate`), and `localStorage` persistence.
- **Core Modules**:
  - Dashboard Overview with KPI cards, revenue/MRR area chart, user growth bar chart, top products, recent transactions, and activity log.
  - User Management powered by TanStack Table, sorting, pagination, search/filters, detail view, and Zod-validated add/edit modals.
  - Roles & Permissions interactive capability matrix with custom role creation.
  - Analytics dashboard with date range tabs, date pickers, conversion funnel, and CSV export.
  - Subscription Management with plan cards, monthly/annual cadence toggle, subscriber status controls, and billing history.
  - Products & Services catalog with grid/table switcher, inventory indicators, and full CRUD.
  - Orders & Transactions ledger with line-item detail modal, status management, and CSV export.
  - Invoice Management with dynamic multi-line-item editor, print-ready layout, and CSV export.
  - Notifications Center with read/unread filtering and delivery preferences.
  - Settings Hub covering Company, Profile, Appearance, Security, Notifications, and Demo Data Reset.
  - Authentication UI suite (Login, Register, Forgot Password, Reset Password, Verify Email).
  - UI Component Library Showcase (`/components`).
