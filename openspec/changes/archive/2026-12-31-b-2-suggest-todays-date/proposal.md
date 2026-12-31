# Proposal

## Why

Delivers B-2: a new plan suggests the user's own date as its start. The app suggests today's UTC date, which is yesterday in the morning in Sydney and tomorrow in the evening in Los Angeles. At a month's edge the plan starts in the wrong month.

## What Changes

- The start date suggested for a new plan is today's date in the browser's time zone.

Out of scope: the date in a backup's file name, and start dates already saved.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `balance-projection`: adds which start date a new plan begins with.

## Impact

- `src/stores/leaveStore.ts`, where the default settings are made.
- Saved plans keep their start date, because the app cannot tell a wrong suggestion from a date the user chose.
