import { createApp, defineComponent, h } from "vue";
import { afterEach, expect, test } from "vitest";
import { useOnlineStatus } from "./useOnlineStatus";

afterEach(() => {
  document.body.innerHTML = "";
});

test("updates_online_status_on_browser_events", () => {
  let status!: ReturnType<typeof useOnlineStatus>;
  const Comp = defineComponent({
    setup() {
      status = useOnlineStatus();
      return () => h("div");
    },
  });

  const container = document.createElement("div");
  document.body.appendChild(container);
  const app = createApp(Comp);
  app.mount(container);

  window.dispatchEvent(new Event("offline"));
  expect(status.isOnline.value).toBe(false);

  window.dispatchEvent(new Event("online"));
  expect(status.isOnline.value).toBe(true);
  app.unmount();
});
