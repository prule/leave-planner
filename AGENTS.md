# AGENTS.md

Leave Planner — a privacy-first, browser-only SPA to track leave balances and plan holidays. No backend, no logins; all data lives in the browser's LocalStorage.

## Tech stack

- **Vue 3** (`<script setup>`, Composition API) + **TypeScript**
- **Vite 7** build tooling; **pnpm** package manager
- **Pinia** for state
- **Tailwind CSS v4** (via `@tailwindcss/postcss`) + PostCSS/autoprefixer
- **chart.js** + **vue-chartjs** (+ `chartjs-plugin-datalabels`) for the projection chart
- **vite-plugin-pwa** (Workbox) — installable PWA, `registerType: 'prompt'`

## Layout

```
index.html            App shell; loads /src/main.ts; Cloudflare Web Analytics beacon
src/
  main.ts             App bootstrap (Vue + Pinia)
  App.vue             Root component / view switching
  stores/
    leaveStore.ts     Single Pinia store — all app state + data model
  composables/
    useLeaveCalculations.ts   Projection / balance math
    usePublicHolidays.ts      Public-holiday fetching
  components/         Views + modals (SpreadsheetView, BalanceChart, SettingsView,
                     AboutView, LeaveModal, WfhModal, FeedbackModal, ReloadPrompt)
vite.config.ts        Vite + PWA config (no hard-coded base — passed per build)
wrangler.toml         Cloudflare Pages project config
```

## State & data model

All state is in `src/stores/leaveStore.ts` (Pinia), persisted to **LocalStorage** via a `watch`. Import/export uses the `LeavePlannerData` type. Core types:

- `Settings` — `startBalance`, `startDate`, `defaultAccrualRate`, `projectionHorizon`, `hoursPerDay`, `financialYearStartMonth`, holiday URL/country/county.
- `LeaveEntry` — a booked leave period (`startDate`, `endDate`, `hoursTaken`, `description`).
- `MonthlyBalance` — per-month `accrual`/`balance` (`null` = use default / auto-calculate) + `notes`.

Domain rule: **hours are the source of truth**; days are derived via `hoursPerDay`. Manual balance overrides re-anchor all future projections.

## Commands

- `pnpm dev` — Vite dev server
- `pnpm build` — alias of `build:cf` (runs `vue-tsc -b` typecheck, then `vite build`)
- `pnpm build:cf` — build with base `/` (Cloudflare custom domain root)
- `pnpm build:gh` — build with base `/leave-planner/` (GitHub Pages subpath)
- `pnpm test` — Vitest once, with coverage; `pnpm test:watch` reruns on change
- `pnpm preview` — preview a build
- `pnpm deploy` — deploy both targets (`deploy:cf` then `deploy:gh`)
- `pnpm deploy:cf` — build (base `/`) + `wrangler pages deploy dist`
- `pnpm deploy:gh` — build (base `/leave-planner/`) + `gh-pages -d dist`

## Conventions & gotchas

- **Unit tests, but no linter.** Vitest runs `src/**/*.test.ts` in jsdom, configured in `vitest.config.ts`. The `vue-tsc -b` typecheck runs inside `build`, not `test`.
- **Two build base paths.** The app deploys to Cloudflare Pages (`leaveplanner.vamonossoftware.com`, base `/`) and GitHub Pages (base `/leave-planner/`). A single build cannot serve both — always use the matching `build:*`/`deploy:*` script; never publish one target's `dist/` to the other.
- **`dist/` is gitignored** (a build artifact). `vite.config.js` is a stale compiled copy of `vite.config.ts` — edit the `.ts`; don't commit regenerated `.js`.
- **Privacy:** never introduce a backend, remote storage, or personal-data upload — data stays in the browser by design.
- Planning docs and specs live under `openspec/` (OpenSpec workflow).

## Verify

All of these must pass:

- `pnpm build`, which type-checks
- `pnpm test`, with a test for each scenario
- a UI change tried in `pnpm dev`

## Process

One backlog item at a time, on a branch `feat/<item-slug>` from an up-to-date `main`. The items are in
[`BACKLOG.md`](BACKLOG.md). The OpenSpec change is named `b-<n>-<item-slug>`.

Run all eight steps in one go, from the user's prompt to a PR that is ready to merge, without pausing between steps.
Stop and ask only when you cannot go on without the user:

- a review finding is a real trade-off with no clear answer in the docs (fix the clear ones, then ask about the rest);
- the item's outcome is ambiguous, or meeting it needs a change of scope the item does not call for;
- a check fails and you cannot find the cause.

A finding you choose not to fix is not a reason to stop: give the reason in the retro.

The `openspec-*` skills say to stop: `openspec-propose` ends after planning and waits for a new
request, and `openspec-update-change` asks before each edit. This process overrides both. A prompt to
do a backlog item is the user's request for all eight steps, so when propose is done, go straight on
to apply without waiting, and make update edits without asking.

1. **Propose**: the user prompts with the item from `BACKLOG.md`. Set it to **In progress**. Run
   `/openspec-propose` with it to write `openspec/changes/<change>/` (proposal, design, spec deltas,
   tasks). You choose the design, within the engineering rules and `openspec/config.yaml`.
   Every "We know it's done when" check must map to a spec scenario.
   `openspec validate <change> --strict` must pass.
2. **Apply**: run `/openspec-apply-change` to work the tasks; done when every task you can do before the
   PR is ticked, every scenario has been tried by hand and Verify passes.
3. **Review**: run all three on the change since `main`:
   - `/openspec-verify-change`: does the code match the change's specs, design and tasks?
   - `/ponytail:ponytail-review`: is it correct, safe, tested and minimal?
   - `/code-review`: does it follow the engineering rules, and achieve the item's outcome?
4. **Fix**: fix every finding from any review (or record in the retro why not), and rerun Verify. If a
   fix changes the behaviour, update the change's spec deltas and tasks to match
   (`/openspec-update-change`).
5. **Draft PR**: commit (Conventional Commits), push, and open a draft PR. CI only builds a PR here, so put the result
   of each Verify check in it.
6. **Archive**: run `/openspec-archive-change` so the spec deltas merge into `openspec/specs/` and the
   change moves to `openspec/changes/archive/`.
7. **Retro**: run `/ponytail:ponytail-debt`, then write `retrospectives/b-<n>-<item-slug>.md` with the
   five sections in [`retrospectives/README.md`](retrospectives/README.md).
8. **PR**: set the backlog item to **Done** with its PR, commit the archived change, the updated specs
   and the retro, push, fill in the PR body from `.github/pull_request_template.md` and mark the PR
   ready. Then stop: the user merges it,
   because merging publishes the site and no CI has tested it.

A change that alters no behaviour (docs, dependencies, tooling) needs no backlog item: use a `chore/` or
`docs/` branch and a PR, and pass Verify.

## Engineering rules

Follow the engineering rules, loaded here from `docs/rules/`. Say so before deviating.

If your tool does not expand the `@` lines below, open and read each of those files before you start.

@docs/rules/rules/core.md
@docs/rules/rules/security.md
@docs/rules/rules/operations.md
@docs/rules/rules/testing.md
@docs/rules/rules/docs.md
@docs/rules/rules/stack.md
@docs/rules/rules/subsystems.md
@docs/rules/rules/web.md
@docs/rules/rules/app.md

`docs/rules/` is vendored from github.com/prule/engineering-rules. **Never edit it here.** Change it upstream, then pull with `git subtree pull --prefix docs/rules https://github.com/prule/engineering-rules.git main --squash`. A PR that pulls it gets a merge commit, not a squash, so the `git-subtree-split` line survives for the next pull.

## Deviations from the rules

- Vue 3, Pinia and LocalStorage, not React, Zustand and Dexie: an existing project keeps its stack (`stack.md`).

## Not yet aligned with the rules

These predate the engineering rules. They are gaps to close, not choices; do not copy them.

- No `./run` script, `.editorconfig` or `sonar-project.properties`.
- No formatter, linter or commit hooks. Only the balance calculations and the store have tests, and there are no e2e tests.
- Version ranges (`^`) in `package.json`, and Actions pinned by tag, not digest.
- `noUncheckedIndexedAccess` is off, and external data isn't validated with Zod.
