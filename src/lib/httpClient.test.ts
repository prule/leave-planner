import { expect, test, vi } from "vitest";
import { z } from "zod";
import { createHttpClient, HttpClientError } from "./httpClient";

const ItemSchema = z.object({ name: z.string() });

test("retries_transient_failures_with_backoff_and_succeeds", async () => {
  const delays: number[] = [];
  const fetchFn = vi
    .fn<typeof fetch>()
    .mockRejectedValueOnce(new Error("network down"))
    .mockResolvedValueOnce(
      new Response(JSON.stringify({ name: "Australia" }), { status: 200 }),
    );
  const client = createHttpClient({
    fetchFn,
    sleepFn: async (ms) => {
      delays.push(ms);
    },
    randomFn: () => 0.5,
  });

  const data = await client.getJson("https://example.test/data", ItemSchema);

  expect(data).toEqual({ name: "Australia" });
  expect(fetchFn).toHaveBeenCalledTimes(2);
  expect(delays).toEqual([250]);
});

test("rejects_invalid_response_schema_with_friendly_error", async () => {
  const fetchFn = vi
    .fn<typeof fetch>()
    .mockImplementation(
      async () => new Response(JSON.stringify({ wrong: 1 }), { status: 200 }),
    );
  const client = createHttpClient({
    fetchFn,
    maxAttempts: 1,
    sleepFn: async () => {},
  });

  await expect(
    client.getJson("https://example.test/bad", ItemSchema),
  ).rejects.toThrow(HttpClientError);
});

test("opens_circuit_breaker_after_threshold_and_recovers_after_cooldown", async () => {
  let now = 1_000;
  const fetchFn = vi.fn<typeof fetch>().mockRejectedValue(new Error("timeout"));
  const client = createHttpClient({
    fetchFn,
    maxAttempts: 1,
    failureThreshold: 2,
    cooldownMs: 10_000,
    nowFn: () => now,
    sleepFn: async () => {},
  });

  await expect(
    client.getJson("https://example.test/a", ItemSchema),
  ).rejects.toThrow(HttpClientError);
  await expect(
    client.getJson("https://example.test/a", ItemSchema),
  ).rejects.toThrow(HttpClientError);

  // Breaker is open: fetch should not be called.
  await expect(
    client.getJson("https://example.test/a", ItemSchema),
  ).rejects.toThrow("temporarily unavailable");
  expect(fetchFn).toHaveBeenCalledTimes(2);

  // After cooldown, breaker closes and allows a retry.
  now += 10_000;
  fetchFn.mockResolvedValueOnce(
    new Response(JSON.stringify({ name: "Recovered" }), { status: 200 }),
  );
  const recovered = await client.getJson("https://example.test/a", ItemSchema);
  expect(recovered).toEqual({ name: "Recovered" });
});
