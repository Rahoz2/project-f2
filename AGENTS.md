# AGENTS.md

## Project

Northstar OS is a recruiter-grade React + TypeScript + Tailwind dashboard.
Build from `northstar_os_frontend_requirements.pdf`. Prioritize original UI composition, accessibility, typed data, reusable components, and working tests.

## Commands

- `npm run dev`
- `npm run lint`
- `npm run typecheck`
- `npm run test`
- `npm run test:e2e`
- `npm run build`
- `npm run check`

## Design Rules

- Use the Ink, Pearl, Aurora design tokens.
- No generic template dashboards.
- No lorem ipsum.
- Every data page needs loading, empty, error, and success states.
- Respect keyboard navigation and focus visibility.

## Code Rules

- TypeScript strict mode.
- Feature-based folder structure.
- Keep reusable UI in `src/components`.
- Keep page-specific logic in `src/features`.
- Use TanStack Query for mock API data.
- Use URL search params for shareable filters where useful.

## Ask Before Changing Scope

- Adding a real backend or database.
- Replacing Vite SPA architecture with Next.js or another framework.
- Changing the visual direction or importing a full template kit.
- Removing the testing or accessibility requirements.
