import { createApp, nextTick, ref } from "vue";
import { beforeEach, expect, test, vi } from "vitest";

const offlineReady = ref(false);
const needRefresh = ref(false);
const updateServiceWorker = vi.fn();

vi.mock("virtual:pwa-register/vue", () => ({
  useRegisterSW: () => ({
    offlineReady,
    needRefresh,
    updateServiceWorker,
  }),
}));

import ReloadPrompt from "./ReloadPrompt.vue";

beforeEach(() => {
  offlineReady.value = false;
  needRefresh.value = false;
  updateServiceWorker.mockReset();
  document.body.innerHTML = "";
});

test("shows_reload_prompt_when_new_version_is_available_and_triggers_update", async () => {
  needRefresh.value = true;
  const container = document.createElement("div");
  document.body.appendChild(container);
  const app = createApp(ReloadPrompt);
  app.mount(container);

  const reloadButton = Array.from(container.querySelectorAll("button")).find(
    (b) => b.textContent?.trim() === "Reload",
  );
  expect(reloadButton).toBeDefined();

  reloadButton?.click();
  await nextTick();

  expect(updateServiceWorker).toHaveBeenCalledOnce();
  app.unmount();
});

test("dismisses_prompt_when_close_is_clicked", async () => {
  offlineReady.value = true;
  const container = document.createElement("div");
  document.body.appendChild(container);
  const app = createApp(ReloadPrompt);
  app.mount(container);

  expect(container.querySelector('[role="alert"]')).not.toBeNull();
  const closeButton = container.querySelector("button");
  closeButton?.click();
  await nextTick();

  expect(container.querySelector('[role="alert"]')).toBeNull();
  app.unmount();
});
