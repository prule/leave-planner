import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { nextTick } from "vue";
import { useLeaveStore } from "./leaveStore";

const STORAGE_KEY = "leave-planner-data";

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});

afterEach(() => {
  vi.restoreAllMocks();
});

test("data_survives_a_reload", async () => {
  useLeaveStore().addLeaveEntry({
    startDate: "2026-02-02",
    endDate: "2026-02-03",
    hoursTaken: 16,
    description: "Beach",
  });
  await nextTick();

  setActivePinia(createPinia());

  expect(useLeaveStore().leaveEntries).toMatchObject([
    { startDate: "2026-02-02", hoursTaken: 16, description: "Beach" },
  ]);
});

test("stored_settings_without_a_newer_field_get_its_default", () => {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ settings: { startBalance: 42 } }),
  );

  expect(useLeaveStore().settings).toMatchObject({
    startBalance: 42,
    hoursPerDay: 7.6,
  });
});

test("unreadable_storage_starts_empty_and_logs_the_error", () => {
  const logged = vi.spyOn(console, "error").mockImplementation(() => {});
  localStorage.setItem(STORAGE_KEY, "{not json");

  const store = useLeaveStore();

  expect(store.leaveEntries).toEqual([]);
  expect(logged).toHaveBeenCalledOnce();
});

test("setting_a_balance_keeps_the_months_accrual_and_notes", () => {
  const store = useLeaveStore();
  store.setMonthlyBalance({ month: "2026-02", accrual: 5, notes: "Part time" });

  store.setMonthlyBalance({ month: "2026-02", balance: 50 });

  expect(store.monthlyBalances).toEqual([
    { month: "2026-02", accrual: 5, balance: 50, notes: "Part time" },
  ]);
});

test("a_saved_start_date_is_kept", () => {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ settings: { startDate: "2025-03-15" } }),
  );

  expect(useLeaveStore().settings.startDate).toBe("2025-03-15");
});

test("invalid_stored_schema_is_rejected_and_logged", () => {
  const logged = vi.spyOn(console, "error").mockImplementation(() => {});
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ leaveEntries: [{ id: 123, hoursTaken: "bad" }] }),
  );

  const store = useLeaveStore();

  expect(store.leaveEntries).toEqual([]);
  expect(logged).toHaveBeenCalledOnce();
});
