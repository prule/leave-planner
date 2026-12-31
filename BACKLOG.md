# Leave Planner — Backlog

> Living document, outcome based. Each item is one PR. Work top to bottom.
> An item says **who** gets **what outcome** and **how we will know**. It does not say how to build it:
> the builder chooses the design, guided by the rules that [`CLAUDE.md`](CLAUDE.md) loads.
> When you start an item, set it to **In progress**; when it is finished, set it to **Done** and note the PR.
>
> Item ids (B-n) are never renumbered or reused. The order of this file, not the number, is the order
> of work.

## Status

| # | Outcome | Status | PR |
| --- | --- | --- | --- |
| B-1 | A plan starts in the month the user chose, in any time zone | Done | [#27](https://github.com/prule/leave-planner/pull/27) |

### B-1: A plan starts in the month the user chose, in any time zone

- **Outcome**: someone west of UTC, such as in the Americas, who starts a plan on the 1st of a month sees that month first. Today they see the month before, with an extra month of accrual in every balance up to the first one they entered by hand.
- **Why now**: the balances are wrong, and balances are what the app is for.
- **We know it's done when**:
  - in Los Angeles, a plan with the start date 1 January 2026 begins in January 2026, and January opens with the start balance;
  - in Sydney, the same plan begins in the same month.
- **Not in this item**: the start date the app suggests for a new plan, and the date in a backup's file name. Both use today's UTC date.
- **Depends on**: nothing.

## How to write an item

- **Outcome**: the change in the world, from the point of view of who gets it, such as the user.
- **Why now**: why it is at this point in the order.
- **We know it's done when**: observable checks. Each one needs a test that proves it.
- **Not in this item**: scope the builder must not pull in.
- **Depends on**: items that must be Done first.

## Not yet items

None yet.
