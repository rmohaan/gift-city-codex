# GIFT City Platform Architecture

## System Design

```mermaid
graph TD
    U[Authenticated User] --> A
    A[Web Client (Next.js App Router)] --> B[UI Layer (Reusable Components)]
    B --> R[Redux Toolkit Store]
    R --> C[Application Screens (Dashboard, Onboarding, Compliance)]
    C --> D[API Routes /app/api/*]
    C --> T[Theme Controller (Light/Dark Toggle)]
    C --> L[Loaders and Spinner UX]

    D --> E[Service Layer giftService]
    D --> AU[Auth Services]
    E --> F[Repository Layer giftRepository]
    F --> G[Mock DB Client withDatabase]
    G --> H[(mock-db.json)]
    AU --> S[(Signed Session Cookie)]

    E --> I[Validation and Business Rules]
    E --> V[Use-Case Rule Engine]
    D --> J[JSON Contracts]
    B --> X[Retrying API Client with Backoff and Jitter]

    K[Future External Integrations] --> D
    K --> L[IFSCA SWIT]
    K --> M[SEBI FPI Systems]
    K --> N[Custodian and Bank Partners]
```

## Layer Responsibilities

- `app/` handles route rendering and API exposure.
- `components/` contains reusable UI building blocks and composed screens.
- `lib/server/services/` owns business rules and validation.
- `lib/server/repositories/` owns persistence orchestration.
- `lib/server/db.ts` provides DB connectivity abstraction.
- `data/mock-db.json` is the mock persistence for local development.

## PRD User Story Mapping

- Use Case 1 (NRI inbound equity): onboarding API + investor registry + fund catalog.
- Use Case 2 (Institutional inbound): institutional investor types + large-ticket order capture.
- Use Case 3 (LRS outbound): outbound fund category and onboarding type support.
- Use Case 4 (Family office): OCI family office investor profile and family investment fund category.
