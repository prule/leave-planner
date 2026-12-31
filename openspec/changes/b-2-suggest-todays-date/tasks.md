# Tasks

## 1. Suggested start date

- [x] 1.1 Add a test for each scenario, with the clock and `TZ` set where the scenario names a time and place; verify that the Sydney and Los Angeles tests fail before the fix
- [x] 1.2 Build the default start date from the local date in `leaveStore.ts`; verify that the tests pass
- [x] 1.3 Add the fix to `CHANGELOG.md`; verify that it is under Unreleased

## 2. Integration

- [x] 2.1 Run Verify (`CLAUDE.md`), including the app in `pnpm dev` with the browser in Sydney and Los Angeles; every check passes
- [ ] 2.2 Open the draft PR; its CI checks are green
