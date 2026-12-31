# ADR 0001: Keep Vue 3, Pinia, and LocalStorage stack

- **Status:** Accepted
- **Date:** 2026-12-31

## Context

`docs/rules/rules/web.md` and `docs/rules/rules/stack.md` default new web apps to React, Zustand, and Dexie. Leave Planner was built before the engineering rules were adopted using Vue 3 (`<script setup>`), Pinia, and `localStorage` for a small, single-user, browser-only leave-balance spreadsheet with no backend.

Rejected options:

- Rewrite the app in React + Zustand + Dexie: high churn with no user-facing benefit for a small, stable SPA.

## Decision

Keep Vue 3, Pinia, and `localStorage` for Leave Planner, in line with `stack.md` ("an existing project keeps its stack").

## Consequences

- No rewrite cost; existing components, Pinia store, and user `localStorage` backups remain compatible.
- `web.md` rules specific to React/Zustand/Dexie/react-hook-form/react-i18next do not apply; Vue equivalents (`vue-tsc`, Pinia, Composition API) are used instead.
- All other `core.md`, `security.md`, `web.md`, `operations.md`, `testing.md`, `docs.md`, and `app.md` rules still apply.
