# B-2: A new plan suggests the user's own date as its start

## Caught by review

- **The design named the wrong precedent** (`/code-review`, both reviewers): `WfhModal.vue` takes only the day from a `Date`. Reworded to name `useLeaveCalculations.ts`.
- **Task 1.1 asked every test to set the clock and `TZ`** (`/code-review`, spec): the saved-date test needs neither. Reworded the task.
- **`CHANGELOG.md` is edited by hand** (`/code-review`, standards): not fixed. The rules expect release-please to write it, but this repo doesn't use it, and `AGENTS.md` doesn't list that gap.
- **One test checks the start date and the first month together** (`/code-review`, standards): not fixed. The two are one scenario, and the failure shows which is wrong.
- **The year and month text is built in three places** (`/code-review`, standards): not fixed. It is one line, and a shared helper would widen this change.
- `/openspec-verify-change` and `/ponytail:ponytail-review`: None.

## Surprises

None.

## Spec drift

None.

## Shortcuts taken

None.

## Lessons

- Search for every use of a flawed call when planning, not after. B-1 found this bug that way, which made it a small item of its own.
- `new Date().toISOString()` for "today" is still used for the backup's file name (`SettingsView.vue`). If it turns up in new code, make it a lint rule once the repo has a linter.
