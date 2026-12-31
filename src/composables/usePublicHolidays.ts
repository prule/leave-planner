import { ref, watch } from "vue";
import { useLeaveStore } from "../stores/leaveStore";
import { httpClient, HttpClientError } from "../lib/httpClient";
import {
  PublicHolidaysResponseSchema,
  type PublicHoliday,
} from "../lib/schemas";

export type { PublicHoliday };

const holidayCache = new Map<string, PublicHoliday[]>();
const isLoading = ref(false);
const error = ref<string | null>(null);

export function usePublicHolidays() {
  const store = useLeaveStore();
  const holidays = ref<PublicHoliday[]>([]);

  async function fetchHolidaysForYear(year: number) {
    const countryCode = store.settings.holidayCountry;
    const countyCode = store.settings.holidayCounty;

    if (!countryCode) {
      holidays.value = [];
      return;
    }

    const cacheKey = `${year}-${countryCode}`;
    let data: PublicHoliday[] = [];

    const cached = holidayCache.get(cacheKey);
    if (cached) {
      data = cached;
      error.value = null;
    } else {
      isLoading.value = true;
      error.value = null;
      try {
        const url = `https://date.nager.at/api/v3/PublicHolidays/${year}/${countryCode}`;
        data = await httpClient.getJson(url, PublicHolidaysResponseSchema);
        holidayCache.set(cacheKey, data);
      } catch (e: unknown) {
        error.value =
          e instanceof HttpClientError
            ? e.message
            : "Could not load public holidays right now.";
        console.error(e);
        data = [];
      } finally {
        isLoading.value = false;
      }
    }

    if (countyCode) {
      holidays.value = data.filter(
        (h) => h.global === true || Boolean(h.counties?.includes(countyCode)),
      );
    } else {
      holidays.value = data;
    }
  }

  watch(
    () => [store.settings.holidayCountry, store.settings.holidayCounty],
    () => {
      error.value = null;
    },
  );

  return {
    holidays,
    isLoading,
    error,
    fetchHolidaysForYear,
  };
}
