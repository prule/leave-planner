# Subsystems

Shared cross-cutting mechanisms built once and reused across features.

| Subsystem                 | Entry point                               | Usage                                                                                                                       |
| ------------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Leave state & persistence | `src/stores/leaveStore.ts`                | Single Pinia store for settings, leave entries, monthly overrides, WFH dates, and `localStorage` persistence.               |
| Balance projection        | `src/composables/useLeaveCalculations.ts` | Month-by-month balance projection and hours-to-days conversion.                                                             |
| Public holidays           | `src/composables/usePublicHolidays.ts`    | Cached Nager.Date public holiday lookup (to be backed by a shared outbound HTTP client with timeout/retry/circuit breaker). |
