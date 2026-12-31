// Feedback goes to one Google Form that every app shares.
export const FEEDBACK_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSeps5i99iOC_4nUHMjV1UN_5wZwYiBmNUn2GZkFKftdfCaUJw/formResponse";

export const FEEDBACK_FIELDS = {
  app: "entry.1110684748",
  version: "entry.453646121",
  build: "entry.728029446",
  message: "entry.1447915239",
  email: "entry.1551617301",
} as const;

const TIMEOUT_MS = 10_000;

/**
 * Send the user's feedback to the shared Google Form.
 * Rejects on network error; Google's cross-origin reply is opaque under no-cors.
 */
export async function sendFeedback(
  message: string,
  email: string,
  fetchFn: typeof fetch = fetch,
): Promise<void> {
  const body = new URLSearchParams({
    [FEEDBACK_FIELDS.app]: "Leave Planner",
    [FEEDBACK_FIELDS.version]: __APP_VERSION__,
    [FEEDBACK_FIELDS.build]: __APP_BUILD__,
    [FEEDBACK_FIELDS.message]: message,
  });
  if (email.trim()) {
    body.set(FEEDBACK_FIELDS.email, email.trim());
  }
  await fetchFn(FEEDBACK_FORM_URL, {
    method: "POST",
    mode: "no-cors",
    body,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}
