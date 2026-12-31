import { defineStore } from "pinia";
import { ref, watch } from "vue";
import { StoredLeavePlannerSchema } from "../lib/schemas";

export interface Settings {
  startBalance: number;
  startDate: string; // YYYY-MM-DD
  defaultAccrualRate: number;
  projectionHorizon: number;
  hoursPerDay: number;
  financialYearStartMonth: number; // 1 for Jan, 12 for Dec
  publicHolidayUrlTemplate: string; // URL with {year} placeholder
  holidayCountry: string;
  holidayCounty: string;
}

export interface LeaveEntry {
  id: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  hoursTaken: number;
  description: string;
}

export interface MonthlyBalance {
  month: string; // YYYY-MM
  accrual?: number | null; // null means "use default"
  balance?: number | null; // null means "calculate automatically"
  notes?: string;
}

// Define a type for the entire store's data for import/export
export type LeavePlannerData = {
  settings: Settings;
  leaveEntries: LeaveEntry[];
  monthlyBalances: MonthlyBalance[];
  wfhDates: string[]; // YYYY-MM-DD
};

export const useLeaveStore = defineStore("leave", () => {
  // Default State
  const today = new Date();
  const defaultSettings: Settings = {
    startBalance: 0,
    // The local date: toISOString() gives the UTC one, which can be yesterday or tomorrow.
    startDate: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`,
    defaultAccrualRate: 10,
    projectionHorizon: 12,
    hoursPerDay: 7.6, // Default standard working day
    financialYearStartMonth: 7, // Default to July
    publicHolidayUrlTemplate:
      "https://raw.githubusercontent.com/prule/leave-planner/main/data/publichols/australia/nsw/{year}.json",
    holidayCountry: "",
    holidayCounty: "",
  };

  const settings = ref<Settings>({ ...defaultSettings });
  const leaveEntries = ref<LeaveEntry[]>([]);
  const monthlyBalances = ref<MonthlyBalance[]>([]);
  const wfhDates = ref<string[]>([]); // Array of YYYY-MM-DD strings

  // Actions
  function addLeaveEntry(entry: Omit<LeaveEntry, "id">) {
    leaveEntries.value.push({
      ...entry,
      id: crypto.randomUUID(),
    });
  }

  function updateLeaveEntry(entry: LeaveEntry) {
    const index = leaveEntries.value.findIndex((e) => e.id === entry.id);
    if (index !== -1) {
      leaveEntries.value[index] = entry;
    }
  }

  function deleteLeaveEntry(id: string) {
    leaveEntries.value = leaveEntries.value.filter((e) => e.id !== id);
  }

  function setMonthlyBalance(balance: MonthlyBalance) {
    const index = monthlyBalances.value.findIndex(
      (b) => b.month === balance.month,
    );

    if (index !== -1) {
      const existing = monthlyBalances.value[index];
      if (!existing) return;
      const updated = { ...existing, ...balance };

      if (balance.accrual === undefined && existing.accrual !== undefined)
        updated.accrual = existing.accrual;
      if (balance.balance === undefined && existing.balance !== undefined)
        updated.balance = existing.balance;

      monthlyBalances.value.splice(index, 1, updated);
    } else {
      monthlyBalances.value.push(balance);
    }
  }

  function toggleWfhDate(date: string) {
    const index = wfhDates.value.indexOf(date);
    if (index === -1) {
      wfhDates.value.push(date);
    } else {
      wfhDates.value.splice(index, 1);
    }
  }

  function updateSettings(newSettings: Settings) {
    settings.value = newSettings;
  }

  function importData(data: LeavePlannerData) {
    // Replace the current state with the imported data
    // Merge with defaults to ensure any new settings fields are present
    settings.value = { ...defaultSettings, ...data.settings };
    leaveEntries.value = data.leaveEntries || [];
    monthlyBalances.value = data.monthlyBalances || [];
    wfhDates.value = data.wfhDates || [];
  }

  // Persistence
  const STORAGE_KEY = "leave-planner-data";

  function load() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = StoredLeavePlannerSchema.safeParse(JSON.parse(stored));
        if (!parsed.success) {
          console.error(
            "Stored leave planner data failed validation",
            parsed.error,
          );
          return;
        }
        const data = parsed.data;
        if (data.settings) {
          settings.value = { ...defaultSettings, ...data.settings };
        }
        if (data.leaveEntries) leaveEntries.value = data.leaveEntries;
        if (data.monthlyBalances) monthlyBalances.value = data.monthlyBalances;
        if (data.wfhDates) wfhDates.value = data.wfhDates;
      } catch (e) {
        console.error("Failed to load data from local storage", e);
      }
    }
  }

  watch(
    [settings, leaveEntries, monthlyBalances, wfhDates],
    () => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          settings: settings.value,
          leaveEntries: leaveEntries.value,
          monthlyBalances: monthlyBalances.value,
          wfhDates: wfhDates.value,
        }),
      );
    },
    { deep: true },
  );

  // Initialize
  load();

  return {
    settings,
    leaveEntries,
    monthlyBalances,
    wfhDates,
    addLeaveEntry,
    updateLeaveEntry,
    deleteLeaveEntry,
    setMonthlyBalance,
    toggleWfhDate,
    updateSettings,
    importData, // Expose the new action
  };
});
