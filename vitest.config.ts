import { defineConfig } from "vitest/config";
import vue from "@vitejs/plugin-vue";

// Apart from vite.config.ts, so tests never load the PWA plugin or the stale vite.config.js.
export default defineConfig({
  plugins: [vue()],
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.ts"],
    coverage: {
      include: ["src/**/*.{ts,vue}"],
      // Imports a virtual module that only the PWA plugin provides.
      exclude: ["src/components/ReloadPrompt.vue"],
      reporter: ["text-summary", "lcov"],
    },
  },
});
