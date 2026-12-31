<script setup lang="ts">
import { computed, watchEffect } from "vue";
import { useLeaveStore } from "../stores/leaveStore";
import { usePublicHolidays } from "../composables/usePublicHolidays";
import BaseModal from "./BaseModal.vue";

const props = defineProps<{
  monthKey: string; // YYYY-MM
  isOpen: boolean;
}>();

defineEmits<{
  close: [];
}>();

const store = useLeaveStore();
const { holidays, fetchHolidaysForYear, isLoading, error } =
  usePublicHolidays();

// Fetch holidays when month changes or modal opens
watchEffect(() => {
  if (props.isOpen && props.monthKey) {
    const [year] = props.monthKey.split("-").map(Number);
    if (year !== undefined) {
      fetchHolidaysForYear(year);
    }
  }
});

// Generate days for the month
const daysInMonth = computed(() => {
  const [year, month] = props.monthKey.split("-").map(Number);
  if (year === undefined || month === undefined) return [];
  const date = new Date(year, month - 1, 1);
  const days = [];

  while (date.getMonth() === month - 1) {
    const dayString = `${year}-${String(month).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    days.push({
      date: dayString,
      dayOfMonth: date.getDate(),
      dayOfWeek: date.getDay(), // 0 = Sunday, 6 = Saturday
      isWeekend: date.getDay() === 0 || date.getDay() === 6,
    });
    date.setDate(date.getDate() + 1);
  }
  return days;
});

function isWfh(date: string) {
  return store.wfhDates.includes(date);
}

function getPublicHoliday(date: string) {
  return holidays.value.find((h) => h.date === date);
}

function toggleDay(date: string) {
  if (getPublicHoliday(date)) return; // Prevent toggling on public holidays
  store.toggleWfhDate(date);
}

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Calculate empty cells for the start of the month to align the grid
const startOffset = computed(() => {
  const firstDay = daysInMonth.value[0];
  return firstDay ? firstDay.dayOfWeek : 0;
});
</script>

<template>
  <BaseModal
    :is-open="isOpen"
    :title="`Work From Home Days - ${monthKey}`"
    @close="$emit('close')"
  >
    <div v-if="isLoading" class="text-sm text-gray-500 mb-2">
      Loading public holidays...
    </div>
    <div
      v-else-if="error"
      role="alert"
      class="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-md p-2 mb-2"
    >
      {{ error }} Public holidays are temporarily unavailable.
    </div>

    <div class="grid grid-cols-7 gap-1 mb-2">
      <div
        v-for="day in weekDays"
        :key="day"
        class="text-center text-xs font-medium text-gray-500 py-1"
      >
        {{ day }}
      </div>
    </div>

    <div class="grid grid-cols-7 gap-1">
      <!-- Empty cells for offset -->
      <div v-for="n in startOffset" :key="'offset-' + n" class="p-2"></div>

      <!-- Days -->
      <button
        v-for="day in daysInMonth"
        :key="day.date"
        @click="toggleDay(day.date)"
        :disabled="!!getPublicHoliday(day.date)"
        :title="getPublicHoliday(day.date)?.name"
        :class="[
          'p-2 rounded-md text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 relative',
          getPublicHoliday(day.date)
            ? 'bg-red-100 text-red-800 cursor-not-allowed border border-red-200'
            : isWfh(day.date)
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-100 text-gray-900 hover:bg-gray-200',
          day.isWeekend ? 'opacity-50' : '',
        ]"
      >
        {{ day.dayOfMonth }}
        <!-- Holiday Indicator Dot -->
        <span
          v-if="getPublicHoliday(day.date)"
          class="absolute top-0 right-0 -mt-1 -mr-1 flex h-3 w-3"
        >
          <span
            class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"
          ></span>
          <span
            class="relative inline-flex rounded-full h-3 w-3 bg-red-500"
          ></span>
        </span>
      </button>
    </div>

    <p class="text-xs text-gray-500 mt-4">
      Click on a day to toggle "Work From Home" status. <br />
      <span
        class="inline-block w-3 h-3 bg-red-100 border border-red-200 rounded-sm mr-1 align-middle"
      ></span>
      Public Holidays are disabled.
      <span
        class="inline-block w-3 h-3 bg-gray-100 rounded-sm mr-1 ml-2 align-middle opacity-50"
      ></span>
      Weekends are dimmed.
    </p>
  </BaseModal>
</template>
