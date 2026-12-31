# Spec Delta

## ADDED Requirements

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
