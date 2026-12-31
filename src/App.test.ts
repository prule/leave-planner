import { createPinia, setActivePinia } from "pinia";
import { createApp, nextTick } from "vue";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "./App.vue";

vi.mock("./components/BalanceChart.vue", () => ({
  default: { template: '<div data-testid="chart-stub" />' },
}));

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  document.body.innerHTML = "";
});

afterEach(() => {
  vi.restoreAllMocks();
});

test("navigates_views_opens_feedback_and_shows_offline_banner", async () => {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const app = createApp(App);
  app.use(createPinia());
  app.mount(container);
  await nextTick();

  const findNavButton = (label: string) =>
    Array.from(
      container.querySelectorAll<HTMLButtonElement>("nav button"),
    ).find((b) => b.textContent?.trim() === label);

  findNavButton("About")?.click();
  await nextTick();
  expect(container.textContent).toContain("About Leave Planner");

  findNavButton("Send Feedback…")?.click();
  await nextTick();
  expect(container.querySelector("dialog")).not.toBeNull();

  window.dispatchEvent(new Event("offline"));
  await nextTick();
  expect(container.querySelector("output")?.textContent).toContain(
    "You are offline",
  );

  app.unmount();
});
