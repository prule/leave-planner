# Proposal

## Why

Delivers B-1: a plan starts in the month the user chose, in any time zone. West of UTC, a start date on the 1st of a month begins the projection a month early, which adds a month of accrual to every balance up to the first one entered by hand.

## What Changes

- The projection's first month is the month written in the start date, whatever the browser's time zone.

Out of scope: the start date suggested for a new plan, and the date in a backup's file name. Both use today's UTC date.

## Capabilities

### New Capabilities

- `balance-projection`: the month-by-month projection of leave balances. This change specifies only its first month.

### Modified Capabilities

None.

## Impact

- `src/composables/useLeaveCalculations.ts`, which the spreadsheet and the chart read.
- Stored data does not change. An affected user sees corrected balances once their app has updated, which they accept at its reload prompt.
