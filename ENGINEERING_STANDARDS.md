# Engineering Standards and Reuse Guide

## Core Principles

- Strict TypeScript-first development. Do not use `any` unless unavoidable.
- Use layered architecture: `route -> service -> repository -> db`.
- Use Redux Toolkit slices for client app state; avoid ad-hoc global state.
- Keep domain contracts centralized in [`/Users/nkrishnakumar/Documents/Mohaan/gift/gift-city/lib/types.ts`](/Users/nkrishnakumar/Documents/Mohaan/gift/gift-city/lib/types.ts).
- API responses should use stable envelopes (`{ data: ... }` or `{ error: ... }`).
- Every business rule belongs in services, not route handlers.
- All external/API and DB I/O should use retry with exponential backoff + jitter.

## Reuse Rules

- Reuse UI primitives from `components/ui/*` instead of inline styling patterns.
- Reuse utility helpers from [`/Users/nkrishnakumar/Documents/Mohaan/gift/gift-city/lib/utils.ts`](/Users/nkrishnakumar/Documents/Mohaan/gift/gift-city/lib/utils.ts).
- Reuse repository access methods for all DB reads/writes.
- Reuse model types from `lib/types.ts` across frontend and backend.
- Reuse typed Redux hooks from `lib/store/hooks.ts` for dispatch/select.

## API Standards

- Runtime for filesystem-backed routes must be `nodejs`.
- Validate incoming payloads in service layer before persistence.
- Return explicit HTTP statuses (`200`, `201`, `400`, etc.).
- Keep endpoints resource-oriented (`/api/investors`, `/api/funds`, `/api/onboarding/applications`).
- Protect privileged routes with session-aware authentication.

## Frontend Standards

- Build screens from composable sections, not monolithic markup.
- Keep data fetching centralized per feature component.
- Use accessible controls (`button`, `label`, meaningful table headers).
- Keep visual system tokenized via CSS variables in `app/globals.css`.

## Testing and Quality Gates

- Run `npm run lint` before merge.
- Add unit tests for service validation and repository mapping when extending features.
- Add integration tests for critical APIs (`onboarding`, `subscriptions`, `dashboard`).
- Maintain tests for retry primitives and auth/session flows.

## Naming Conventions

- Files: `kebab-case.ts`.
- Components: `PascalCase` exports.
- Types/interfaces: `PascalCase`.
- Constants: `SCREAMING_SNAKE_CASE`.
