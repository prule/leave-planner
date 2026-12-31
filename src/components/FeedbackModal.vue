<script setup lang="ts">
import { ref } from "vue";
import { sendFeedback } from "../lib/feedback";
import { useModalAccessibility } from "../composables/useModalAccessibility";

const props = defineProps<{
  isOpen: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();

const modalRef = ref<HTMLElement | null>(null);
const message = ref("");
const email = ref("");
const isSubmitting = ref(false);
const errorMessage = ref<string | null>(null);
const submitted = ref(false);

function close() {
  errorMessage.value = null;
  submitted.value = false;
  emit("close");
}

useModalAccessibility(() => props.isOpen, modalRef, close);

async function submit() {
  if (!message.value.trim()) return;
  isSubmitting.value = true;
  errorMessage.value = null;
  try {
    await sendFeedback(message.value.trim(), email.value);
    message.value = "";
    email.value = "";
    submitted.value = true;
  } catch {
    errorMessage.value = "Your feedback couldn't be sent. Please try again.";
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <dialog
    v-if="isOpen"
    ref="modalRef"
    open
    aria-modal="true"
    aria-labelledby="feedback-modal-title"
    class="fixed inset-0 bg-gray-600/50 overflow-y-auto h-full w-full max-w-none max-h-none m-0 border-0 z-50 flex items-center justify-center p-4"
    @click.self="close"
  >
    <div
      class="relative w-full max-w-lg rounded-lg border bg-white p-6 shadow-xl"
    >
      <div class="flex items-center justify-between pb-3">
        <h2
          id="feedback-modal-title"
          class="text-lg font-semibold text-gray-900"
        >
          Send Feedback
        </h2>
        <button
          type="button"
          aria-label="Close feedback dialog"
          class="text-gray-400 hover:text-gray-600"
          @click="close"
        >
          <span class="text-2xl leading-none">&times;</span>
        </button>
      </div>

      <div v-if="submitted" class="space-y-4">
        <output
          class="block text-sm text-green-800 bg-green-50 border border-green-200 rounded-md p-3"
        >
          Thank you — your feedback has been sent.
        </output>
        <div class="flex justify-end">
          <button
            type="button"
            class="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            @click="close"
          >
            Close
          </button>
        </div>
      </div>

      <form v-else class="space-y-4" @submit.prevent="submit">
        <div>
          <label
            for="feedback-message"
            class="block text-sm font-medium text-gray-700"
          >
            Message
          </label>
          <textarea
            id="feedback-message"
            v-model="message"
            rows="4"
            required
            placeholder="Share a bug report, suggestion, or question…"
            class="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>

        <div>
          <label
            for="feedback-email"
            class="block text-sm font-medium text-gray-700"
          >
            Email (optional)
          </label>
          <input
            id="feedback-email"
            v-model="email"
            type="email"
            placeholder="you@example.com"
            class="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>

        <p
          v-if="errorMessage"
          role="alert"
          class="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md p-2"
        >
          {{ errorMessage }}
        </p>

        <div class="flex justify-end gap-2 pt-2">
          <button
            type="button"
            class="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            @click="close"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="isSubmitting"
            class="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {{ isSubmitting ? "Sending…" : "Send Feedback" }}
          </button>
        </div>
      </form>
    </div>
  </dialog>
</template>
