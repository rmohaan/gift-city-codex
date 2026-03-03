# GIFT City Mutual Funds Platform

Enterprise-grade Next.js application implementing the PRD user stories for GIFT City IFSC mutual fund operations.

## Stack

- Next.js (App Router)
- TypeScript (strict)
- Tailwind CSS
- Redux Toolkit + React Redux
- shadcn-style reusable UI architecture (`components/ui`)
- Mock backend via Next API routes
- Mock DB connectivity with repository/service layers

## Features Implemented

- Dashboard for AUM, onboarding TAT, settlement SLA, NAV accuracy, compliance risk.
- Centralized client state management using Redux Toolkit.
- Authenticated access with mock session login/logout.
- Journey rule engine covering all PRD Use Cases & Investor Journeys.
- Retry with backoff + jitter for API and DB I/O.
- Dark/light mode toggle and loader UX for perceived performance.
- Investor registry for NRI, OCI family office, institutions, global HNIs, and LRS investors.
- Fund universe mapped to inbound, outbound, institutional, and family investment structures.
- Digital onboarding workflow with API-backed application creation.
- Compliance alert monitoring and reporting pipeline views.

## API Endpoints

- `GET /api/dashboard/overview`
- `GET /api/investors`
- `GET /api/funds`
- `GET /api/compliance/alerts`
- `GET /api/reports`
- `GET /api/onboarding/applications`
- `POST /api/onboarding/applications`
- `GET /api/orders/subscriptions`
- `POST /api/orders/subscriptions`
- `GET /api/journeys`
- `POST /api/journeys`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/session`

## Architecture

See [`/Users/nkrishnakumar/Documents/Mohaan/gift/gift-city/docs/ARCHITECTURE.md`](/Users/nkrishnakumar/Documents/Mohaan/gift/gift-city/docs/ARCHITECTURE.md) for the Mermaid architecture diagram and layer design.
See [`/Users/nkrishnakumar/Documents/Mohaan/gift/gift-city/docs/USE_CASE_COVERAGE.md`](/Users/nkrishnakumar/Documents/Mohaan/gift/gift-city/docs/USE_CASE_COVERAGE.md) for use-case contrast and coverage matrix.

## Engineering Standards

See [`/Users/nkrishnakumar/Documents/Mohaan/gift/gift-city/ENGINEERING_STANDARDS.md`](/Users/nkrishnakumar/Documents/Mohaan/gift/gift-city/ENGINEERING_STANDARDS.md) for coding guidelines and reuse standards.

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Login with: `ops.admin@giftifsc.mock` / `Pass@1234`.
