<script setup lang="ts">
import { onErrorCaptured, ref } from "vue";

defineProps<{
  regionName: string;
}>();

const hasError = ref(false);

onErrorCaptured((error) => {
  console.error(
    `Error in ${error instanceof Error ? error.message : String(error)}`,
    error,
  );
  hasError.value = true;
  return false;
});

function retry() {
  hasError.value = false;
}
</script>

<template>
  <div
    v-if="hasError"
    role="alert"
    class="rounded-lg border border-red-200 bg-red-50 p-4 text-red-900"
  >
    <p class="text-sm font-medium">
      Something went wrong while rendering {{ regionName }}.
    </p>
    <button
      type="button"
      class="mt-2 inline-flex items-center rounded-md bg-red-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-800"
      @click="retry"
    >
      Try again
    </button>
  </div>
  <slot v-else />
</template>
