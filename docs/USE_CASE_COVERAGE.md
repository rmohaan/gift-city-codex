# Use Case Coverage Review

## Gap Review (Before This Change)

| PRD Use Case | Missing Before | Status Now |
| --- | --- | --- |
| Use Case 1: NRI inbound equities | No Route-2 concentration controls (20 investors, <=25% single investor, <=20% single investee) | Implemented in `evaluateJourneyRules` |
| Use Case 2: Institutional inbound | No due-diligence/governance checks enforced | Implemented in `evaluateJourneyRules` |
| Use Case 3: LRS outbound | No LRS declaration/Form A2 validation | Implemented in `evaluateJourneyRules` |
| Use Case 4: Family office FIF | No family-constitution/multi-country/corpus controls | Implemented in `evaluateJourneyRules` |

## Current Controls Implemented

- Core KYC checks for all journeys: passport + address proof + tax ID.
- Use-case specific controls evaluated and persisted with decision ledger.
- `APPROVED` / `REJECTED` / `UNDER_REVIEW` decision workflow.
- Journey decision reason captured for auditability.

## Implementation Paths

- Rule engine: `lib/server/services/gift-service.ts`
- Persistence: `lib/server/repositories/gift-repository.ts`
- API: `app/api/journeys/route.ts`
- UI workflow + ledger: `components/dashboard/dashboard-shell.tsx`
