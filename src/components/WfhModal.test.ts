import { createPinia, setActivePinia } from "pinia";
import { createApp, nextTick } from "vue";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { httpClient, HttpClientError } from "../lib/httpClient";
import { useLeaveStore } from "../stores/leaveStore";
import WfhModal from "./WfhModal.vue";

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  document.body.innerHTML = "";
});

afterEach(() => {
  vi.restoreAllMocks();
});

test("shows_error_banner_when_holidays_fail_and_allows_toggling_wfh_day", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(httpClient, "getJson").mockRejectedValueOnce(
    new HttpClientError("Service is temporarily unavailable."),
  );

  const pinia = createPinia();
  setActivePinia(pinia);
  const store = useLeaveStore();
  store.settings.holidayCountry = "US";

  const container = document.createElement("div");
  document.body.appendChild(container);
  const app = createApp(WfhModal, { isOpen: true, monthKey: "2029-05" });
  app.use(pinia);
  app.mount(container);
  await nextTick();
  await nextTick();

  expect(container.querySelector('[role="alert"]')?.textContent).toContain(
    "Public holidays are temporarily unavailable",
  );

  const dayFive = Array.from(
    container.querySelectorAll<HTMLButtonElement>("button"),
  ).find((b) => b.textContent?.trim() === "5");
  dayFive?.click();
  await nextTick();

  expect(store.wfhDates).toContain("2029-05-05");
  app.unmount();
});
