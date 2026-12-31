import { createPinia, setActivePinia } from "pinia";
import { createApp, nextTick } from "vue";
import { afterEach, beforeEach, expect, test } from "vitest";
import { useLeaveStore } from "../stores/leaveStore";
import LeaveModal from "./LeaveModal.vue";

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  document.body.innerHTML = "";
});

afterEach(() => {
  document.body.innerHTML = "";
});

test("adds_a_leave_entry_for_the_selected_month", async () => {
  const pinia = createPinia();
  setActivePinia(pinia);
  const store = useLeaveStore();

  const container = document.createElement("div");
  document.body.appendChild(container);
  const app = createApp(LeaveModal, { isOpen: true, monthKey: "2026-07" });
  app.use(pinia);
  app.mount(container);
  await nextTick();

  const textInput =
    container.querySelector<HTMLInputElement>('input[type="text"]')!;
  textInput.value = "Winter break";
  textInput.dispatchEvent(new Event("input"));

  const hoursInput = container.querySelector<HTMLInputElement>(
    'input[type="number"]',
  )!;
  hoursInput.value = "15.2";
  hoursInput.dispatchEvent(new Event("input"));

  container.querySelector("form")!.dispatchEvent(new Event("submit"));
  await nextTick();

  expect(store.leaveEntries).toHaveLength(1);
  expect(store.leaveEntries[0]).toMatchObject({
    description: "Winter break",
    hoursTaken: 15.2,
    startDate: "2026-07-01",
  });
  app.unmount();
});
