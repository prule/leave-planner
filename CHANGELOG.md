# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.1](https://github.com/prule/leave-planner/compare/v1.1.0...v1.1.1) (2027-01-02)


### Bug Fixes

* keep installed copies updating when the version changes ([#31](https://github.com/prule/leave-planner/issues/31)) ([7ea8e5c](https://github.com/prule/leave-planner/commit/7ea8e5cb9d08d373302b2f9bee1ffffba7f7a16f))
* start a plan in the month of its start date in any time zone ([#27](https://github.com/prule/leave-planner/issues/27)) ([1575027](https://github.com/prule/leave-planner/commit/1575027d577f5fc7b8b0affee01960e99a3fa776))
* suggest today's local date for a new plan ([#28](https://github.com/prule/leave-planner/issues/28)) ([fe823d3](https://github.com/prule/leave-planner/commit/fe823d30b86429b56edb231ac3751f755fd07cf9))

## [1.1.0] - 2026-03-01

### Added

- Implemented automatic reloading for the PWA when a new version is available.
- Added Work From Home day tracking
- Configurable Financial Year start month
- Added financial year totals
- Added public holidays datasource for showing on WFH selector
- Show beginning of year on chart
- Updated About page

### Changed

- Upgraded project dependencies.
- Updated code to be compatible with Tailwind 4.

### Fixed

- Resolved compilation errors after dependency upgrades.

## [1.0.0] - 2026-02-28

### Added

- Monthly spreadsheet view to track leave balance.
- Ability to manage leave entries with descriptions.
- A line graph to visualize projected leave balance over time.
- Settings page to configure initial balance, accrual rates, and projection horizon.
- Data export to JSON/CSV.
- PWA support for installation on devices.
