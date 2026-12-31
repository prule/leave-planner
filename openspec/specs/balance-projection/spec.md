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

### Requirement: A new plan suggests today's date

When no plan is saved, the start date SHALL be today's date in the browser's time zone. A saved start date SHALL be kept.

#### Scenario: Morning, east of UTC

- **GIVEN** a browser in Sydney with no saved plan
- **WHEN** the app opens at 9 am on 1 February 2026
- **THEN** the start date is 1 February 2026, and the first projected month is February 2026

#### Scenario: Evening, west of UTC

- **GIVEN** a browser in Los Angeles with no saved plan
- **WHEN** the app opens at 5 pm on 31 January 2026
- **THEN** the start date is 31 January 2026, and the first projected month is January 2026

#### Scenario: Saved start date

- **GIVEN** a saved plan with the start date 15 March 2025
- **WHEN** the app opens on another day
- **THEN** the start date is still 15 March 2025
