import { createApp, nextTick } from "vue";
import { afterEach, expect, test, vi } from "vitest";

vi.mock("../lib/feedback", () => ({
  sendFeedback: vi.fn(),
}));

import { sendFeedback } from "../lib/feedback";
import FeedbackModal from "./FeedbackModal.vue";

afterEach(() => {
  vi.clearAllMocks();
  document.body.innerHTML = "";
});

test("submits_feedback_and_shows_confirmation", async () => {
  vi.mocked(sendFeedback).mockResolvedValueOnce();
  const container = document.createElement("div");
  document.body.appendChild(container);
  const app = createApp(FeedbackModal, { isOpen: true });
  app.mount(container);
  await nextTick();

  const textarea =
    container.querySelector<HTMLTextAreaElement>("#feedback-message")!;
  textarea.value = "Great app";
  textarea.dispatchEvent(new Event("input"));

  const email = container.querySelector<HTMLInputElement>("#feedback-email")!;
  email.value = "me@example.com";
  email.dispatchEvent(new Event("input"));

  container.querySelector("form")!.dispatchEvent(new Event("submit"));
  await nextTick();
  await nextTick();

  expect(sendFeedback).toHaveBeenCalledWith("Great app", "me@example.com");
  expect(container.querySelector("output")?.textContent).toContain("sent");
  app.unmount();
});

test("keeps_message_and_shows_error_when_send_fails", async () => {
  vi.mocked(sendFeedback).mockRejectedValueOnce(new Error("offline"));
  const container = document.createElement("div");
  document.body.appendChild(container);
  const app = createApp(FeedbackModal, { isOpen: true });
  app.mount(container);
  await nextTick();

  const textarea =
    container.querySelector<HTMLTextAreaElement>("#feedback-message")!;
  textarea.value = "Keep my text";
  textarea.dispatchEvent(new Event("input"));

  container.querySelector("form")!.dispatchEvent(new Event("submit"));
  await nextTick();
  await nextTick();

  expect(container.querySelector('[role="alert"]')?.textContent).toContain(
    "couldn't be sent",
  );
  expect(textarea.value).toBe("Keep my text");
  app.unmount();
});
