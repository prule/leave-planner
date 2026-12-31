import type { ZodType } from "zod";

export class HttpClientError extends Error {
  constructor(
    message: string,
    readonly causeError?: unknown,
  ) {
    super(message);
    this.name = "HttpClientError";
  }
}

export interface HttpClientOptions {
  timeoutMs?: number;
  maxAttempts?: number;
  baseDelayMs?: number;
  failureThreshold?: number;
  cooldownMs?: number;
  fetchFn?: typeof fetch;
  sleepFn?: (ms: number) => Promise<void>;
  nowFn?: () => number;
  randomFn?: () => number;
}

interface BreakerState {
  consecutiveFailures: number;
  openedAt: number | null;
}

const DEFAULT_TIMEOUT_MS = 8_000;
const DEFAULT_MAX_ATTEMPTS = 3;
const DEFAULT_BASE_DELAY_MS = 200;
const DEFAULT_FAILURE_THRESHOLD = 3;
const DEFAULT_COOLDOWN_MS = 30_000;

function getOrigin(url: string): string {
  try {
    return new URL(url).origin;
  } catch {
    return url;
  }
}

export function createHttpClient(defaults: HttpClientOptions = {}) {
  const breakers = new Map<string, BreakerState>();

  function isOpen(origin: string, now: number, cooldownMs: number): boolean {
    const state = breakers.get(origin);
    if (state?.openedAt == null) return false;
    if (now - state.openedAt >= cooldownMs) {
      state.openedAt = null;
      return false;
    }
    return true;
  }

  function recordSuccess(origin: string): void {
    breakers.set(origin, { consecutiveFailures: 0, openedAt: null });
  }

  function recordFailure(origin: string, now: number, threshold: number): void {
    const state = breakers.get(origin) ?? {
      consecutiveFailures: 0,
      openedAt: null,
    };
    state.consecutiveFailures += 1;
    if (state.consecutiveFailures >= threshold) {
      state.openedAt = now;
    }
    breakers.set(origin, state);
  }

  async function getJson<T>(
    url: string,
    schema: ZodType<T>,
    overrides: HttpClientOptions = {},
  ): Promise<T> {
    const timeoutMs =
      overrides.timeoutMs ?? defaults.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    const maxAttempts =
      overrides.maxAttempts ?? defaults.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
    const baseDelayMs =
      overrides.baseDelayMs ?? defaults.baseDelayMs ?? DEFAULT_BASE_DELAY_MS;
    const failureThreshold =
      overrides.failureThreshold ??
      defaults.failureThreshold ??
      DEFAULT_FAILURE_THRESHOLD;
    const cooldownMs =
      overrides.cooldownMs ?? defaults.cooldownMs ?? DEFAULT_COOLDOWN_MS;
    const fetchFn = overrides.fetchFn ?? defaults.fetchFn ?? fetch;
    const sleepFn =
      overrides.sleepFn ??
      defaults.sleepFn ??
      ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
    const nowFn = overrides.nowFn ?? defaults.nowFn ?? Date.now;
    const randomFn = overrides.randomFn ?? defaults.randomFn ?? Math.random;

    const origin = getOrigin(url);
    if (isOpen(origin, nowFn(), cooldownMs)) {
      throw new HttpClientError(
        "Service is temporarily unavailable. Please try again shortly.",
      );
    }

    let lastError: unknown;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        const response = await fetchFn(url, {
          method: "GET",
          signal: AbortSignal.timeout(timeoutMs),
        });
        if (!response.ok) {
          throw new HttpClientError(
            `Upstream request failed with status ${response.status}.`,
          );
        }
        const json: unknown = await response.json();
        const parsed = schema.safeParse(json);
        if (!parsed.success) {
          throw new HttpClientError(
            "Received unexpected data from the upstream service.",
            parsed.error,
          );
        }
        recordSuccess(origin);
        return parsed.data;
      } catch (error: unknown) {
        lastError = error;
        if (attempt < maxAttempts) {
          const backoff = baseDelayMs * 2 ** (attempt - 1);
          const jitter = Math.round(backoff * 0.5 * randomFn());
          await sleepFn(backoff + jitter);
        }
      }
    }

    recordFailure(origin, nowFn(), failureThreshold);
    if (lastError instanceof HttpClientError) {
      throw lastError;
    }
    throw new HttpClientError(
      "Could not reach the service. Please check your connection and try again.",
      lastError,
    );
  }

  return { getJson };
}

export const httpClient = createHttpClient();
