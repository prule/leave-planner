import { createPinia, setActivePinia } from "pinia";
import { createApp, nextTick } from "vue";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { httpClient, HttpClientError } from "../lib/httpClient";
import SettingsView from "./SettingsView.vue";

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  document.body.innerHTML = "";
});

afterEach(() => {
  vi.restoreAllMocks();
});

test("loads_countries_and_regions_through_http_client", async () => {
  const spy = vi
    .spyOn(httpClient, "getJson")
    .mockResolvedValueOnce([{ countryCode: "AU", name: "Australia" }])
    .mockResolvedValueOnce([
      {
        date: "2026-06-08",
        name: "King's Birthday",
        global: false,
        counties: ["AU-NSW", "AU-VIC"],
      },
    ]);

  const container = document.createElement("div");
  document.body.appendChild(container);
  const app = createApp(SettingsView);
  app.use(createPinia());
  app.mount(container);
  await nextTick();
  await nextTick();

  expect(spy).toHaveBeenCalledTimes(1);
  expect(container.textContent).toContain("Australia");

  const countrySelect = Array.from(container.querySelectorAll("select")).find(
    (s) => s.textContent?.includes("Australia"),
  );
  if (countrySelect) {
    countrySelect.value = "AU";
    countrySelect.dispatchEvent(new Event("change"));
  }
  await nextTick();
  await nextTick();

  expect(spy).toHaveBeenCalledTimes(2);
  expect(container.textContent).toContain("AU-NSW");
  app.unmount();
});

test("displays_friendly_error_when_countries_fail_to_load", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(httpClient, "getJson").mockRejectedValueOnce(
    new HttpClientError("Could not reach the service."),
  );

  const container = document.createElement("div");
  document.body.appendChild(container);
  const app = createApp(SettingsView);
  app.use(createPinia());
  app.mount(container);
  await nextTick();
  await nextTick();

  expect(container.textContent).toContain("Could not reach the service.");
  app.unmount();
});

test("validates_imported_backup_json_with_zod_schema", async () => {
  const alertSpy = vi.spyOn(window, "alert").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(httpClient, "getJson").mockResolvedValueOnce([]);

  const container = document.createElement("div");
  document.body.appendChild(container);
  const app = createApp(SettingsView);
  app.use(createPinia());
  app.mount(container);
  await nextTick();

  const fileInput =
    container.querySelector<HTMLInputElement>('input[type="file"]')!;
  const validPayload = JSON.stringify({
    settings: { startBalance: 55 },
    leaveEntries: [],
    monthlyBalances: [],
  });
  const validFile = new File([validPayload], "backup.json", {
    type: "application/json",
  });
  Object.defineProperty(fileInput, "files", {
    value: [validFile],
    configurable: true,
  });
  fileInput.dispatchEvent(new Event("change"));
  await new Promise((resolve) => setTimeout(resolve, 20));

  expect(alertSpy).toHaveBeenCalledWith("Data imported successfully!");

  const badFile = new File([JSON.stringify({ bad: true })], "bad.json", {
    type: "application/json",
  });
  Object.defineProperty(fileInput, "files", {
    value: [badFile],
    configurable: true,
  });
  fileInput.dispatchEvent(new Event("change"));
  await new Promise((resolve) => setTimeout(resolve, 20));

  expect(alertSpy).toHaveBeenCalledWith(
    "Failed to import data. Please ensure you are using a valid JSON backup file.",
  );
  app.unmount();
});
