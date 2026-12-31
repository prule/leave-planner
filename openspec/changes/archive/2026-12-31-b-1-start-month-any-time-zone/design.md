# Design

## Context

The start date is stored as `YYYY-MM-DD`, from a date input. `new Date('2026-01-01')` reads that as midnight UTC, and `getMonth()` then answers in local time, which west of UTC is still 31 December.

## Goals / Non-Goals

**Goals:** read the start month without a time zone conversion.

**Non-Goals:** a date library or a shared date type. This is the only place that parses a stored date.

## Decisions

- **Take the year and month from the text.** `formatMonthDisplay` in the same file already splits a month key this way. Alternative: `new Date(startDate + 'T00:00')`, which parses as local time but keeps a conversion that a later edit could break.
- **Test by setting `TZ` in the test.** The bug depends on the machine's zone, so a test that uses the default zone passes on a developer's machine in Sydney and proves nothing.

## Risks / Trade-offs

- [A start date that is not `YYYY-MM-DD`, from a hand-edited import] → `2026/01/01` used to parse and now gives an empty projection. The app only writes `YYYY-MM-DD`. Validating imports is a known gap in `AGENTS.md`.

## Follow-up

- The suggested start date and the backup's file name use `new Date().toISOString()`, today's UTC date. In Sydney before 10 or 11 am that is yesterday, so on the 1st a new plan starts a month early.
