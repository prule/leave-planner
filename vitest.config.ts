import { defineConfig } from "vitest/config";
import vue from "@vitejs/plugin-vue";

const virtualPwaStub = {
  name: "virtual-pwa-register-stub",
  resolveId(id: string) {
    if (id === "virtual:pwa-register/vue") {
      return "\0virtual:pwa-register/vue";
    }
    return undefined;
  },
  load(id: string) {
    if (id === "\0virtual:pwa-register/vue") {
      return `import { ref } from "vue";
export function useRegisterSW() {
  return { offlineReady: ref(false), needRefresh: ref(false), updateServiceWorker: () => Promise.resolve() };
}`;
    }
    return undefined;
  },
};

// Apart from vite.config.ts, so tests never load the PWA plugin.
export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify("1.1.0-test"),
    __APP_BUILD__: JSON.stringify("test-sha"),
  },
  plugins: [vue(), virtualPwaStub],
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.ts"],
    coverage: {
      include: ["src/**/*.{ts,vue}"],
      reporter: ["text-summary", "lcov"],
    },
  },
});
