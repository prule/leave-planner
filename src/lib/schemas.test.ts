import { expect, test } from "vitest";
import {
  CountriesResponseSchema,
  ImportLeavePlannerSchema,
  PublicHolidaysResponseSchema,
  StoredLeavePlannerSchema,
} from "./schemas";

test("accepts_partial_stored_settings_for_backwards_compatibility", () => {
  const result = StoredLeavePlannerSchema.safeParse({
    settings: { startBalance: 42 },
  });

  expect(result.success).toBe(true);
});

test("rejects_stored_data_with_invalid_leave_entry_shape", () => {
  const result = StoredLeavePlannerSchema.safeParse({
    leaveEntries: [{ id: 123, hoursTaken: "eight" }],
  });

  expect(result.success).toBe(false);
});

test("rejects_import_missing_required_collections", () => {
  const result = ImportLeavePlannerSchema.safeParse({
    settings: { startBalance: 10 },
  });

  expect(result.success).toBe(false);
});

test("parses_valid_nager_countries_and_holidays", () => {
  const countries = CountriesResponseSchema.safeParse([
    { countryCode: "AU", name: "Australia" },
  ]);
  const holidays = PublicHolidaysResponseSchema.safeParse([
    { date: "2026-01-26", name: "Australia Day", global: true, counties: null },
  ]);

  expect(countries.success).toBe(true);
  expect(holidays.success).toBe(true);
});
