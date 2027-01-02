# AGENTS.md

Leave Planner — privacy-first, browser-only Vue 3 + Vite + Pinia PWA for leave tracking and holiday planning. All user data stays in `localStorage`.

## Tasks

- `./run setup` — install pinned dependencies and register Husky git hooks
- `./run dev` — start Vite dev server (port 5185)
- `./run build` — type-check, build into `dist/`, write `dist/version.json`
- `./run test` — format, lint, and run Vitest with coverage
- `./run verify` — check-only format, lint, duplication, tests, and build

## Conventions & gotchas

- **Stack deviation:** Vue 3, Pinia, and `localStorage` instead of React, Zustand, and Dexie ([ADR 0001](docs/adr/0001-vue-pinia-localstorage-stack.md)).
- **Subsystems:** Read [docs/subsystems.md](docs/subsystems.md) before adding shared logic.
- **Two deploy base paths:** `pnpm run build:cf` uses `/` (Cloudflare Pages); `pnpm run build:gh` uses `/leave-planner/` (GitHub Pages). Never publish one target's `dist/` to the other.
- **Version:** release-please sets the version: never bump it by hand. Each push to `main` opens or updates a release PR; merging that PR bumps `package.json`, writes `CHANGELOG.md` and tags the release.
- **Service worker:** its filename stays `sw-1.1.0.js` in every version. Installed copies check that URL for updates, so renaming it strands them.
- **Privacy:** Never add a backend, remote storage, or personal-data upload.
- **Process:** Before starting a backlog item, read `docs/rules/process/backlog-item.md` and follow it.

## Engineering rules

Follow the engineering rules loaded from `docs/rules/`. Say so before deviating.
If your tool does not expand `@` lines, read each file below before starting.

@docs/rules/rules/core.md
@docs/rules/rules/security.md
@docs/rules/rules/operations.md
@docs/rules/rules/testing.md
@docs/rules/rules/docs.md
@docs/rules/rules/stack.md
@docs/rules/rules/subsystems.md
@docs/rules/rules/web.md
@docs/rules/rules/app.md

`docs/rules/` is vendored from `github.com/prule/engineering-rules`. **Never edit it here.** Pull updates with `git subtree pull --prefix docs/rules https://github.com/prule/engineering-rules.git main --squash` and merge with a merge commit (not squash).
