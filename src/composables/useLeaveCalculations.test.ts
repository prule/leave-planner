import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { useLeaveStore } from "../stores/leaveStore";
import { useLeaveCalculations } from "./useLeaveCalculations";

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 0, 15) });
  localStorage.clear();
  setActivePinia(createPinia());
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

function planFromJanuary() {
  const store = useLeaveStore();
  store.updateSettings({
    ...store.settings,
    startDate: "2026-01-15",
    startBalance: 100,
    defaultAccrualRate: 10,
    projectionHorizon: 2,
    hoursPerDay: 8,
  });
  return { store, rows: useLeaveCalculations().rows };
}

test("projects_from_the_start_month_to_the_horizon", () => {
  const { rows } = planFromJanuary();

  expect(rows.value.map((r) => r.monthKey)).toEqual([
    "2026-01",
    "2026-02",
    "2026-03",
  ]);
});

test("projects_nothing_without_a_start_date", () => {
  const { store, rows } = planFromJanuary();

  store.settings.startDate = "";

  expect(rows.value).toEqual([]);
});

test("carries_each_closing_balance_into_the_next_month", () => {
  const { rows } = planFromJanuary();

  expect(rows.value.map((r) => [r.openingBalance, r.closingBalance])).toEqual([
    [100, 110],
    [110, 120],
    [120, 130],
  ]);
});

test("subtracts_leave_in_the_month_it_starts", () => {
  const { store, rows } = planFromJanuary();

  store.addLeaveEntry({
    startDate: "2026-02-27",
    endDate: "2026-03-02",
    hoursTaken: 16,
    description: "Beach",
  });

  expect(rows.value.map((r) => r.closingBalance)).toEqual([110, 104, 114]);
});

test("derives_days_from_hours_per_day", () => {
  const { rows } = planFromJanuary();

  expect(rows.value[0]?.closingDays).toBe(110 / 8);
});

test("zero_accrual_override_replaces_the_default_rate", () => {
  const { store, rows } = planFromJanuary();

  store.setMonthlyBalance({ month: "2026-02", accrual: 0 });

  expect(rows.value.map((r) => r.accrued)).toEqual([10, 0, 10]);
});

test("balance_override_re_anchors_later_months", () => {
  const { store, rows } = planFromJanuary();

  store.setMonthlyBalance({ month: "2026-02", balance: 50 });

  expect(rows.value.map((r) => r.closingBalance)).toEqual([110, 50, 60]);
});

test.each([
  ["west_of_utc", "America/Los_Angeles"],
  ["east_of_utc", "Australia/Sydney"],
])(
  "a_plan_from_the_first_of_the_month_starts_in_that_month_%s",
  (_, timeZone) => {
    vi.stubEnv("TZ", timeZone);
    const { store, rows } = planFromJanuary();

    store.settings.startDate = "2026-01-01";

    expect(rows.value[0]).toMatchObject({
      monthKey: "2026-01",
      openingBalance: 100,
    });
  },
);

test.each([
  [
    "sydney_morning",
    "Australia/Sydney",
    "2026-01-31T22:00:00Z",
    "2026-02-01",
    "2026-02",
  ],
  [
    "los_angeles_evening",
    "America/Los_Angeles",
    "2026-02-01T01:00:00Z",
    "2026-01-31",
    "2026-01",
  ],
])(
  "a_new_plan_starts_on_the_users_own_date_%s",
  (_, timeZone, now, startDate, firstMonth) => {
    vi.stubEnv("TZ", timeZone);
    vi.setSystemTime(now);

    const store = useLeaveStore();

    expect([
      store.settings.startDate,
      useLeaveCalculations().rows.value[0]?.monthKey,
    ]).toEqual([startDate, firstMonth]);
  },
);
