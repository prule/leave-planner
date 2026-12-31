import { createApp } from "vue";
import { afterEach, expect, test } from "vitest";
import AboutView from "./AboutView.vue";

afterEach(() => {
  document.body.innerHTML = "";
});

test("displays_build_version_commit_and_public_links", () => {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const app = createApp(AboutView);
  app.mount(container);

  expect(container.textContent).toContain("1.1.0-test");
  expect(container.textContent).toContain("test-sha");
  const hrefs = Array.from(container.querySelectorAll("a")).map((a) => a.href);
  expect(hrefs).toContain("https://leaveplanner.vamonossoftware.com/");
  expect(hrefs).toContain("https://github.com/prule/leave-planner");
  app.unmount();
});
