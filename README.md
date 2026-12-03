# NexaPilot UI — Multipurpose SaaS & Business Admin Dashboard Template

Version: **1.0.0**

---

## 1. Product Introduction

**NexaPilot UI** is a complete, production-structured React, TypeScript, and Tailwind CSS admin dashboard template designed for SaaS founders, software agencies, freelancers, and product engineering teams. It ships with 12+ working pages, a modular reusable UI component library, interactive Recharts visualizations, TanStack Table data grids, React Hook Form + Zod validation, persistent light/dark themes, and realistic demo state stored locally in `localStorage`.

> **Important Note on Demo Data & Authentication:** All CRUD operations, authentication screens, role matrices, and exports run client-side against local demo state (`src/data/demoData.ts` + `localStorage`). Connect your backend REST/GraphQL APIs and server-side authentication/authorization before deploying to production.

---

## 2. Features

- **12+ Complete Application Views**:
  - **Dashboard Overview**: KPIs (Revenue, Users, Subscriptions, MRR), interactive revenue & user growth charts, recent transactions, top-performing products, activity feed, and quick actions.
  - **User Management**: Sortable & paginated TanStack Table, live debounced search, status/role filters, Add/Edit modals with Zod validation, detail drawer, and delete confirmation.
  - **Roles & Permissions**: Administrator, Manager, Editor, and Customer roles, custom role creation, and interactive module permission matrix.
  - **Analytics**: Timeframe and date-picker filters, revenue/growth/activity charts, conversion funnel, and working CSV export.
  - **Subscription Management**: Active/Trial/Cancelled metrics, monthly/annual plan cards, subscriber status controls, and billing history ledger.
  - **Products & Services**: Grid & table views, category filters, inventory progress bars, and Add/Edit/Delete CRUD.
  - **Orders & Transactions**: Searchable payment ledger, detail modal with line items, status updates, and CSV export.
  - **Invoice Management**: Dynamic multi-line-item invoice builder, Paid/Pending/Overdue filters, CSV export, and print-ready invoice layout (`window.print()`).
  - **Notifications Center**: Synced header dropdown & full page view, read/unread toggles, category filters, and delivery preferences.
  - **Settings Hub**: General & company metadata, administrator profile, appearance (Light/Dark/System + accent color presets), security interface, and demo data reset.
  - **Authentication UI**: Login, Register, Forgot Password, Reset Password (with strength bar), and Email Verification screens.
  - **UI Component Library Showcase**: Interactive gallery of every reusable primitive (`/components`).
- **Light & Dark Themes**: Powered by Tailwind CSS v4 `@custom-variant dark` and CSS variables with `localStorage` persistence.
- **Responsive Design**: Collapsible desktop sidebar, mobile slide-over drawer, responsive data tables, and touch-friendly controls.

---

## 3. Technology Stack

- **React 19** & **TypeScript**
- **Vite** (fast dev server and production bundler)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **React Router DOM** (`react-router-dom`)
- **Lucide React** (`lucide-react`)
- **Recharts** (`recharts`)
- **TanStack Table** (`@tanstack/react-table`)
- **React Hook Form** + **Zod** (`react-hook-form`, `@hookform/resolvers`, `zod`)

---

## 4. Requirements

- **Node.js** 18.18+ or 20+ (LTS recommended)
- **npm** 9+ (or pnpm / yarn)

---

## 5. Installation

```bash
# 1. Extract the package or clone the repository
cd nexapilot-ui

# 2. Install dependencies
npm install
```

---

## 6. How to Run Locally

```bash
npm run dev
```

The development server starts on `http://localhost:3000`.

To run TypeScript type checks:

```bash
npm run lint
```

---

## 7. How to Build for Production

```bash
npm run build
```

This outputs an optimized static bundle to `dist/`. Preview the production build locally with:

```bash
npm run preview
```

---

## 8. Project Structure

```text
src/
├── assets/images/               # Bundled avatar and product imagery
├── components/
│   ├── charts/                  # Recharts wrappers (RevenueChart, UserGrowthChart, ActivityLineChart)
│   ├── layout/                  # AppLayout, AuthLayout, Sidebar, Header, GlobalSearchModal
│   └── ui/                      # Reusable UI primitives (Button, Badge, Card, DataTable, Modal, etc.)
├── config/
│   ├── navigation.ts            # Sidebar navigation groups and route titles
│   └── theme.ts                 # Centralized accent presets and storage keys
├── contexts/
│   ├── AppDataContext.tsx       # Centralized demo CRUD state + localStorage persistence
│   ├── ThemeContext.tsx         # Light/Dark/System theme + accent color + sidebar state
│   └── ToastContext.tsx         # Global toast notification stack
├── data/
│   └── demoData.ts              # Initial realistic demo dataset (marked as demo data)
├── hooks/
│   ├── useDebounce.ts
│   └── useLocalStorage.ts
├── pages/
│   ├── analytics/
│   ├── authentication/
│   ├── components-showcase/
│   ├── dashboard/
│   ├── invoices/
│   ├── notifications/
│   ├── orders/
│   ├── products/
│   ├── roles/
│   ├── settings/
│   ├── subscriptions/
│   └── users/
├── routes/
│   └── AppRoutes.tsx            # Route definitions
├── types/
│   └── index.ts                 # All TypeScript domain interfaces
├── utils/
│   ├── cn.ts                    # Classname helper
│   └── format.ts                # Currency, date, initials, and CSV export utilities
├── App.tsx
├── index.css                    # Tailwind v4 entry, @custom-variant dark, CSS tokens, print rules
└── main.tsx
```

---

## 9. How to Change Colors and Themes

1. **CSS Tokens (`src/index.css`)**: Adjust `:root` and `.dark` CSS custom properties (`--np-accent`, `--np-accent-hover`, `--font-display`, `--font-sans`, `--font-mono`).
2. **Accent Presets (`src/config/theme.ts`)**: Add or edit entries in `ACCENT_PRESETS` (`cobalt`, `indigo`, `emerald`, `slate`). Users can also switch presets live under **Settings → Appearance**.
3. **Typography (`index.html` & `src/index.css`)**: Update the Google Fonts `<link>` in `index.html` and `--font-*` variables in `src/index.css`.

---

## 10. How to Customize Components

All reusable components live in `src/components/ui/` and are re-exported from `src/components/ui/index.ts`.

Example importing from the UI library:

```tsx
import { Button, Card, CardHeader, CardTitle, CardContent, DataTable } from '../../components/ui';
```

Each component accepts standard props plus `className` for Tailwind overrides.

---

## 11. How to Add New Pages

1. Create your page component inside `src/pages/<feature>/MyNewPage.tsx`.
2. Register the route in `src/routes/AppRoutes.tsx` inside `<Route element={<AppLayout />}>`.
3. Add a navigation entry to `SIDEBAR_NAV_GROUPS` and a page title to `ROUTE_TITLES` in `src/config/navigation.ts`.

---

## 12. How to Integrate an API

`AppDataContext` (`src/contexts/AppDataContext.tsx`) acts as the single state boundary for the application:

1. Replace the initial `useLocalStorage` seed in `AppDataContext.tsx` (or migrate to TanStack Query / `fetch`) with your API endpoints.
2. Convert synchronous mutations (`addUser`, `updateUser`, `deleteUser`, `addInvoice`, etc.) into async API calls (`POST`, `PATCH`, `DELETE`) with server-side validation and error handling.
3. Replace the frontend demo forms in `src/pages/authentication/*` with your real authentication provider (JWT, OAuth, session cookies, etc.) and protect routes accordingly.

---

## 13. How to Replace Demo Data

All template demo data is isolated in `src/data/demoData.ts`. To swap in your own initial dataset or connect live data:
- Edit or remove `DEMO_USERS`, `DEMO_ROLES`, `DEMO_PRODUCTS`, `DEMO_ORDERS`, `DEMO_INVOICES`, `DEMO_SUBSCRIPTIONS`, `DEMO_NOTIFICATIONS`, and `DEMO_SETTINGS` in `src/data/demoData.ts`.
- Users can also clear modified browser state anytime via **Settings → Appearance → Restore Default Demo Data**.

---

## 14. Troubleshooting

- **Port 3000 already in use**: Run `npx vite --port=3001` or stop the conflicting process.
- **Stale demo state after editing `demoData.ts`**: Clear `nexapilot_demo_state_v1` in browser DevTools → Application → Local Storage, or click **Restore Default Demo Data** in Settings.
- **TypeScript errors after adding packages**: Run `npm run lint` to inspect exact type mismatches.

---

## 15. Support Information

For buyer customization questions, bug reports, or marketplace licensing inquiries, contact support via your Codester item support tab and include your Node.js version, browser, and steps to reproduce.
