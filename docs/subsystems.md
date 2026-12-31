# Subsystems

Shared cross-cutting mechanisms built once and reused across features.

| Subsystem                 | Entry point                               | Usage                                                                                                                                                         |
| ------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Outbound HTTP client      | `src/lib/httpClient.ts`                   | Shared `GET` JSON client with `AbortSignal.timeout`, exponential backoff + jitter retries (up to 3 attempts), per-origin circuit breaker, and Zod validation. |
| Boundary schemas          | `src/lib/schemas.ts`                      | Zod schemas validating `localStorage` persistence, JSON backup imports, and Nager.Date API responses.                                                         |
| Feedback submission       | `src/lib/feedback.ts`                     | Native `no-cors` POST to the shared Google Form `formResponse` endpoint with timeout and build metadata.                                                      |
| Leave state & persistence | `src/stores/leaveStore.ts`                | Single Pinia store for settings, leave entries, monthly overrides, WFH dates, and `localStorage` persistence.                                                 |
| Balance projection        | `src/composables/useLeaveCalculations.ts` | Month-by-month balance projection and hours-to-days conversion.                                                                                               |
| Public holidays           | `src/composables/usePublicHolidays.ts`    | Cached Nager.Date public holiday lookup using `httpClient`.                                                                                                   |
