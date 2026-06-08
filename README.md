# Northstar OS

Northstar OS is a recruiter-grade React dashboard for product analytics and experimentation. This repository is built from `northstar_os_frontend_requirements.pdf`, which is the source of truth for scope, stack, visual direction, and phased implementation.

## Current Implementation

Implemented the portfolio front-end scope from the PDF:

- Public landing page and mocked login flow.
- Authenticated app shell with grouped sidebar navigation, top bar, command palette, workspace menu, user menu, and responsive drawer.
- Overview, funnels, experiments, customers, customer profile, reports, report detail, settings, and 404 routes.
- MSW mock API with deterministic data: 60+ customers, 12 experiments, 8 reports, and 120+ customer events.
- TanStack Query data fetching, URL-synced filters, optimistic note updates, and error/empty/loading states.
- Recharts dashboards, TanStack Table customer grid, React Hook Form + Zod validation, Zustand preferences, Radix dialogs/menus/tabs/tooltips, and Lucide icons.
- Vitest component/unit tests and Playwright e2e smoke coverage.

## Local Setup

```bash
npm install
npm run dev
```

## Scripts

```bash
npm run dev
npm run build
npm run preview
npm run lint
npm run format
npm run typecheck
npm run test
npm run test:e2e
npm run check
```

## Stack Notes

The PDF specifies React, TypeScript, Vite, React Router, Tailwind CSS, TanStack Query, Zustand, React Hook Form, Zod, MSW, Recharts, TanStack Table, Radix UI primitives, Lucide icons, Vitest, React Testing Library, Playwright, ESLint, Prettier, and a package manager. This repo now uses npm per the latest project direction.

One small support package, `@hookform/resolvers`, is included because it is the standard bridge between React Hook Form and Zod validation.

## Demo Walkthrough

1. Open the landing page and use **Open live demo**.
2. Submit the mocked login form to enter `/app/overview`.
3. Use the command palette with `Ctrl K`.
4. Review overview charts and funnel filters.
5. Open experiments, create a draft, and test note rollback by saving a note containing `fail`.
6. Filter customers, open a drawer, then open a customer profile.
7. Open a report and export JSON or CSV.
8. Change theme preference in settings.

## Design System Notes

The app uses the PDF tokens:

- Ink: `#0B1020`, `#151C2E`
- Pearl: `#F8F5EE`, `#F1EBDD`
- Mint: `#35D7A1`
- Blue: `#6EA8FF`
- Coral: `#FF7A59`
- Card radius: `22px`
- Control radius: `14px`
- Soft shadow: `0 18px 50px rgb(11 16 32 / 0.16)`

The visual goal is a premium internal SaaS product: calm, useful, data-forward, and custom rather than template-driven.
