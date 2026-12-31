# Design

## Context

`leaveStore.ts` builds the default start date with `new Date().toISOString()`, which is always UTC. Default settings are made each time the store is created, and saved values replace them.

## Goals / Non-Goals

**Goals:** build the date from the local year, month and day.

**Non-Goals:** a shared date helper. The backup's file name has the same flaw, but it is cosmetic and out of scope; a helper is worth making when a second caller needs it.

## Decisions

- **Build the text from `getFullYear`, `getMonth` and `getDate`**, the way `useLeaveCalculations.ts` builds its month key. Alternative: `toLocaleDateString('en-CA')`, which is shorter but relies on that locale's format staying `YYYY-MM-DD`.
- **Test on both sides of UTC, at a month's edge.** The old code gives a wrong month in each.

## Risks / Trade-offs

- [A wrong suggestion saved before this fix] → stays. The user can correct it in Settings.

## Follow-up

- The backup's file name still uses the UTC date (`SettingsView.vue`).
