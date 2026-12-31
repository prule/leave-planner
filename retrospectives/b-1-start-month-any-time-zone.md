# B-1: A plan starts in the month the user chose, in any time zone

## Caught by review

- **No scenario for an empty start date** (`/code-review`, standards): the spec covered only happy paths. Added the scenario; `projects_nothing_without_a_start_date` already tested it.
- **Two overstated sentences** (`/code-review`, spec): a returning user gets the fix when they accept the update, not at the next load, and a balance entered by hand stops the extra month of accrual. Reworded.
- **No changelog entry** (`/ponytail:ponytail-review`): added under Unreleased.
- **A start date that is not `YYYY-MM-DD` gives an empty projection with no error** (`/code-review`, standards): not fixed. The app writes only that format, and validating imports is a known gap in `AGENTS.md`.
- **The task list ends with the CI task, not with Verify** (`/code-review`, standards): not fixed. `openspec/config.yaml` asks for Verify last, but CI can only run after it.
- **Splitting `YYYY-MM` text is repeated in five files** (`/code-review`, standards): not fixed. It is one line each, and a shared helper would widen this change.
- `/openspec-verify-change`: None.

## Surprises

- The suggested start date for a new plan is today's UTC date. In Sydney before 10 or 11 am that is yesterday, so on the 1st a new plan starts a month early. Cause: `new Date().toISOString()` in `leaveStore.ts`. Left out of this item; it needs one of its own.
- Both `/code-review` reviewers said CI could not run. Cause: an out-of-date note in the user's own agent instructions. It ran.

## Spec drift

None.

## Shortcuts taken

None.

## Lessons

- Set the time zone in any test about dates. In Sydney, where this app is developed, the old code passed.
- `openspec/config.yaml` and step 5 of the shared process disagree about which task comes last. Fix the config line in its own PR.
