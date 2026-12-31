import { createApp, defineComponent, h, nextTick, ref } from "vue";
import { afterEach, expect, test, vi } from "vitest";
import ErrorBoundary from "./ErrorBoundary.vue";

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

test("catches_child_render_error_and_recovers_on_retry", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const shouldThrow = ref(true);

  const Child = defineComponent({
    setup() {
      return () => {
        if (shouldThrow.value) throw new Error("boom");
        return h("p", "Recovered content");
      };
    },
  });

  const Root = defineComponent({
    setup() {
      return () =>
        h(ErrorBoundary, { regionName: "test widget" }, () => h(Child));
    },
  });

  const container = document.createElement("div");
  document.body.appendChild(container);
  const app = createApp(Root);
  app.mount(container);
  await nextTick();

  expect(container.querySelector('[role="alert"]')?.textContent).toContain(
    "test widget",
  );

  shouldThrow.value = false;
  container.querySelector("button")?.click();
  await nextTick();

  expect(container.textContent).toContain("Recovered content");
  app.unmount();
});
