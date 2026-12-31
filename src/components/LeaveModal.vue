<script setup lang="ts">
import { ref, computed, watchEffect } from "vue";
import { useLeaveStore, type LeaveEntry } from "../stores/leaveStore";
import BaseModal from "./BaseModal.vue";

const props = defineProps<{
  monthKey: string; // YYYY-MM
  isOpen: boolean;
}>();

defineEmits<{
  close: [];
}>();

const store = useLeaveStore();

// Filter leave entries for this month
const monthEntries = computed(() => {
  return store.leaveEntries.filter((entry) =>
    entry.startDate.startsWith(props.monthKey),
  );
});

// Calculate min and max dates for the date picker
const minDate = computed(() => {
  return `${props.monthKey}-01`;
});

const maxDate = computed(() => {
  const [year, month] = props.monthKey.split("-").map(Number);
  if (year === undefined || month === undefined) return `${props.monthKey}-28`;
  // Get the last day of the month: day 0 of the next month
  const lastDay = new Date(year, month, 0).getDate();
  return `${props.monthKey}-${String(lastDay).padStart(2, "0")}`;
});

// Form state for new/editing entry
const isEditing = ref(false);
const editingId = ref<string | null>(null);
const form = ref({
  startDate: "",
  endDate: "",
  hoursTaken: 0,
  description: "",
});

function resetForm() {
  // Default start date to the 1st of the current month
  const [year, month] = props.monthKey.split("-");
  const defaultDate = `${year}-${month}-01`;

  form.value = {
    startDate: defaultDate,
    endDate: defaultDate,
    hoursTaken: 7.6, // Default standard day
    description: "",
  };
  isEditing.value = false;
  editingId.value = null;
}

function editEntry(entry: LeaveEntry) {
  form.value = {
    startDate: entry.startDate,
    endDate: entry.endDate,
    hoursTaken: entry.hoursTaken,
    description: entry.description,
  };
  editingId.value = entry.id;
  isEditing.value = true;
}

function saveEntry() {
  if (isEditing.value && editingId.value) {
    store.updateLeaveEntry({
      id: editingId.value,
      ...form.value,
    });
  } else {
    store.addLeaveEntry({
      ...form.value,
    });
  }
  resetForm();
}

function deleteEntry(id: string) {
  if (confirm("Are you sure you want to delete this leave entry?")) {
    store.deleteLeaveEntry(id);
  }
}

// Initialize form when modal opens
watchEffect(() => {
  if (props.isOpen && !isEditing.value) {
    resetForm();
  }
});
</script>

<template>
  <BaseModal
    :is-open="isOpen"
    :title="`Manage Leave - ${monthKey}`"
    @close="$emit('close')"
  >
    <!-- List of existing entries -->
    <div class="mt-4 mb-6">
      <h4
        class="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2"
      >
        Entries
      </h4>
      <ul class="divide-y divide-gray-200 border border-gray-200 rounded-md">
        <li
          v-for="entry in monthEntries"
          :key="entry.id"
          class="p-3 flex justify-between items-center hover:bg-gray-50"
        >
          <div>
            <p class="text-sm font-medium text-gray-900">
              {{ entry.description }}
            </p>
            <p class="text-xs text-gray-500">
              {{ entry.startDate }} ({{ entry.hoursTaken }} hrs)
            </p>
          </div>
          <div class="flex space-x-2">
            <button
              @click="editEntry(entry)"
              class="text-blue-600 hover:text-blue-900 text-xs"
            >
              Edit
            </button>
            <button
              @click="deleteEntry(entry.id)"
              class="text-red-600 hover:text-red-900 text-xs"
            >
              Delete
            </button>
          </div>
        </li>
        <li
          v-if="monthEntries.length === 0"
          class="p-3 text-sm text-gray-500 text-center"
        >
          No leave entries for this month.
        </li>
      </ul>
    </div>

    <!-- Add/Edit Form -->
    <div class="bg-gray-50 p-4 rounded-md border border-gray-200">
      <h4 class="text-sm font-medium text-gray-900 mb-3">
        {{ isEditing ? "Edit Entry" : "Add New Entry" }}
      </h4>
      <form @submit.prevent="saveEntry" class="space-y-3">
        <div>
          <label class="block text-xs font-medium text-gray-700"
            >Description</label
          >
          <input
            v-model="form.description"
            type="text"
            required
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2"
          />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-medium text-gray-700"
              >Start Date</label
            >
            <input
              v-model="form.startDate"
              type="date"
              :min="minDate"
              :max="maxDate"
              required
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2"
            />
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-700"
              >Hours Taken</label
            >
            <input
              v-model.number="form.hoursTaken"
              type="number"
              step="0.01"
              required
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2"
            />
          </div>
        </div>
        <div class="flex justify-end space-x-2 pt-2">
          <button
            v-if="isEditing"
            type="button"
            @click="resetForm"
            class="text-gray-600 hover:text-gray-800 text-sm"
          >
            Cancel Edit
          </button>
          <button
            type="submit"
            class="inline-flex justify-center rounded-md border border-transparent bg-blue-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            {{ isEditing ? "Update" : "Add" }}
          </button>
        </div>
      </form>
    </div>
  </BaseModal>
</template>
