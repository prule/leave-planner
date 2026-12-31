<script setup lang="ts">
import { ref } from "vue";
import SettingsView from "./components/SettingsView.vue";
import SpreadsheetView from "./components/SpreadsheetView.vue";
import AboutView from "./components/AboutView.vue";
import ReloadPrompt from "./components/ReloadPrompt.vue";
import FeedbackModal from "./components/FeedbackModal.vue";
import ErrorBoundary from "./components/ErrorBoundary.vue";
import { useOnlineStatus } from "./composables/useOnlineStatus";

const currentView = ref<"spreadsheet" | "settings" | "about">("spreadsheet");
const isFeedbackModalOpen = ref(false);
const { isOnline } = useOnlineStatus();
</script>

<template>
  <div class="min-h-screen bg-gray-100 font-sans text-gray-900">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
    >
      Skip to main content
    </a>

    <!-- Header -->
    <ErrorBoundary region-name="navigation">
      <header class="bg-white shadow sticky top-0 z-20">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between h-16">
            <div class="flex">
              <div class="flex-shrink-0 flex items-center">
                <h1 class="text-xl font-bold text-blue-600">Leave Planner</h1>
              </div>
              <nav
                aria-label="Primary"
                class="hidden sm:ml-6 sm:flex sm:space-x-8"
              >
                <button
                  type="button"
                  @click="currentView = 'spreadsheet'"
                  :class="[
                    currentView === 'spreadsheet'
                      ? 'border-blue-500 text-gray-900'
                      : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700',
                    'inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium',
                  ]"
                >
                  Planner
                </button>
                <button
                  type="button"
                  @click="currentView = 'settings'"
                  :class="[
                    currentView === 'settings'
                      ? 'border-blue-500 text-gray-900'
                      : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700',
                    'inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium',
                  ]"
                >
                  Settings
                </button>
                <button
                  type="button"
                  @click="currentView = 'about'"
                  :class="[
                    currentView === 'about'
                      ? 'border-blue-500 text-gray-900'
                      : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700',
                    'inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium',
                  ]"
                >
                  About
                </button>
                <button
                  type="button"
                  @click="isFeedbackModalOpen = true"
                  class="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                >
                  Send Feedback…
                </button>
              </nav>
            </div>
          </div>
        </div>
      </header>
    </ErrorBoundary>

    <output
      v-if="!isOnline"
      aria-live="polite"
      class="block bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-sm text-amber-900"
    >
      You are offline. Changes stay saved locally in your browser; public
      holiday lookups and feedback require a connection.
    </output>

    <!-- Main Content -->
    <main id="main-content" class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <ErrorBoundary region-name="the main view">
        <div v-if="currentView === 'settings'">
          <SettingsView />
        </div>
        <div v-else-if="currentView === 'spreadsheet'">
          <SpreadsheetView />
        </div>
        <div v-else-if="currentView === 'about'">
          <AboutView />
        </div>
      </ErrorBoundary>
    </main>

    <!-- PWA Reload Prompt -->
    <ReloadPrompt />
    <FeedbackModal
      :is-open="isFeedbackModalOpen"
      @close="isFeedbackModalOpen = false"
    />
  </div>
</template>
