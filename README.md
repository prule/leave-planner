# Leave Planner

A privacy-first, browser-only PWA to track leave balances, plan holidays, and log Work From Home days. All data stays in your browser's `localStorage`.

Live site: https://leaveplanner.vamonossoftware.com (also mirrored at https://prule.github.io/leave-planner/)

## Prerequisites

- Node.js (pinned in [.node-version](.node-version))
- pnpm (pinned in `packageManager` in [package.json](package.json))
- `shellcheck`

## Quick start

```sh
./run setup   # install dependencies and register git hooks
./run dev     # start dev server at http://localhost:5185
./run test    # format, lint, and run unit tests with coverage
./run verify  # full check-only verification (format, lint, dup, tests, build)
./run build   # type-check and build into dist/
```

No environment variables are required to run locally.

## Documentation

- Product notes and screenshots: [docs/ReadMe.md](docs/ReadMe.md)
- Engineering rules & contributor workflow: [AGENTS.md](AGENTS.md)
- Specifications: [openspec/specs/](openspec/specs/)
