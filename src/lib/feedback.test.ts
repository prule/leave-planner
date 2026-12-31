import { expect, test, vi } from "vitest";
import { FEEDBACK_FIELDS, FEEDBACK_FORM_URL, sendFeedback } from "./feedback";

test("posts_feedback_with_build_metadata_and_optional_email", async () => {
  const fetchFn = vi
    .fn<typeof fetch>()
    .mockResolvedValue(new Response(null, { status: 200 }));

  await sendFeedback("Love the projection chart", "user@example.com", fetchFn);

  expect(fetchFn).toHaveBeenCalledOnce();
  const [url, init] = fetchFn.mock.calls[0] ?? [];
  expect(url).toBe(FEEDBACK_FORM_URL);
  expect(init?.mode).toBe("no-cors");
  expect(init?.method).toBe("POST");
  const body = init?.body as URLSearchParams;
  expect(body.get(FEEDBACK_FIELDS.app)).toBe("Leave Planner");
  expect(body.get(FEEDBACK_FIELDS.version)).toBe("1.1.0-test");
  expect(body.get(FEEDBACK_FIELDS.build)).toBe("test-sha");
  expect(body.get(FEEDBACK_FIELDS.message)).toBe("Love the projection chart");
  expect(body.get(FEEDBACK_FIELDS.email)).toBe("user@example.com");
});

test("omits_email_field_when_blank", async () => {
  const fetchFn = vi
    .fn<typeof fetch>()
    .mockResolvedValue(new Response(null, { status: 200 }));

  await sendFeedback("Anonymous note", "   ", fetchFn);

  const body = fetchFn.mock.calls[0]?.[1]?.body as URLSearchParams;
  expect(body.has(FEEDBACK_FIELDS.email)).toBe(false);
});
