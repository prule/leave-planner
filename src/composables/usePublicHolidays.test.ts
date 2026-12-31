import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { useLeaveStore } from "../stores/leaveStore";
import { httpClient, HttpClientError } from "../lib/httpClient";
import { usePublicHolidays } from "./usePublicHolidays";

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});

afterEach(() => {
  vi.restoreAllMocks();
});

test("fetches_and_filters_holidays_by_county_and_uses_cache", async () => {
  const spy = vi.spyOn(httpClient, "getJson").mockResolvedValueOnce([
    { date: "2027-01-01", name: "New Year", global: true, counties: null },
    {
      date: "2027-06-08",
      name: "King's Birthday",
      global: false,
      counties: ["AU-NSW"],
    },
    {
      date: "2027-11-02",
      name: "Melbourne Cup",
      global: false,
      counties: ["AU-VIC"],
    },
  ]);

  const store = useLeaveStore();
  store.settings.holidayCountry = "AU";
  store.settings.holidayCounty = "AU-NSW";

  const { holidays, fetchHolidaysForYear } = usePublicHolidays();
  await fetchHolidaysForYear(2027);
  await fetchHolidaysForYear(2027);

  expect(spy).toHaveBeenCalledOnce();
  expect(holidays.value.map((h) => h.name)).toEqual([
    "New Year",
    "King's Birthday",
  ]);
});

test("exposes_friendly_error_when_holiday_fetch_fails", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(httpClient, "getJson").mockRejectedValueOnce(
    new HttpClientError("Service is temporarily unavailable."),
  );

  const store = useLeaveStore();
  store.settings.holidayCountry = "NZ";

  const { holidays, error, fetchHolidaysForYear } = usePublicHolidays();
  await fetchHolidaysForYear(2028);

  expect(holidays.value).toEqual([]);
  expect(error.value).toBe("Service is temporarily unavailable.");
});
