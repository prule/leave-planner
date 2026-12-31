import { createApp, defineComponent, h, nextTick, ref } from "vue";
import { afterEach, expect, test } from "vitest";
import BaseModal from "./BaseModal.vue";

afterEach(() => {
  document.body.innerHTML = "";
});

test("closes_on_escape_traps_focus_and_restores_previous_focus", async () => {
  const trigger = document.createElement("button");
  trigger.textContent = "Open";
  document.body.appendChild(trigger);
  trigger.focus();

  const isOpen = ref(true);
  const Root = defineComponent({
    setup() {
      return () =>
        h(
          BaseModal,
          {
            isOpen: isOpen.value,
            title: "Test Dialog",
            onClose: () => {
              isOpen.value = false;
            },
          },
          () => h("button", { id: "inner-btn" }, "Inside"),
        );
    },
  });

  const container = document.createElement("div");
  document.body.appendChild(container);
  const app = createApp(Root);
  app.mount(container);
  await nextTick();

  const innerBtn = container.querySelector<HTMLButtonElement>("#inner-btn");
  const closeBtn = Array.from(container.querySelectorAll("button")).find(
    (b) => b.textContent?.trim() === "Close",
  );
  expect(document.activeElement).toBe(innerBtn);

  // Shift+Tab on first focusable wraps to last
  window.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Tab", shiftKey: true }),
  );
  expect(document.activeElement).toBe(closeBtn);

  // Tab on last focusable wraps to first
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" }));
  expect(document.activeElement).toBe(innerBtn);

  // Escape closes modal and returns focus to trigger
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
  await nextTick();

  expect(isOpen.value).toBe(false);
  expect(document.activeElement).toBe(trigger);
  app.unmount();
});
