# balance-projection Specification

## Purpose

Projects leave balances month by month from the user's start date, so they can see how much leave they will have and when.

## Requirements

### Requirement: The projection starts in the start date's month

The projection SHALL begin in the calendar month written in the user's start date, whatever the browser's time zone, and that month SHALL open with the start balance.

#### Scenario: First of the month, west of UTC

- **GIVEN** a browser in Los Angeles
- **WHEN** the start date is 1 January 2026 and the start balance is 100 hours
- **THEN** the first projected month is January 2026, and it opens with 100 hours

#### Scenario: First of the month, east of UTC

- **GIVEN** a browser in Sydney
- **WHEN** the start date is 1 January 2026 and the start balance is 100 hours
- **THEN** the first projected month is January 2026, and it opens with 100 hours

#### Scenario: No start date

- **WHEN** the start date is empty
- **THEN** the projection has no months
