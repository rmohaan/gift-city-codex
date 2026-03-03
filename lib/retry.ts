export interface RetryOptions {
  attempts?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
  jitterRatio?: number;
  shouldRetry?: (error: unknown, attempt: number) => boolean;
}

const defaultRetryOptions: Required<Omit<RetryOptions, "shouldRetry">> = {
  attempts: 3,
  baseDelayMs: 120,
  maxDelayMs: 1500,
  jitterRatio: 0.35,
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function withJitter(delayMs: number, jitterRatio: number): number {
  const spread = delayMs * jitterRatio;
  const jitter = (Math.random() * 2 - 1) * spread;
  return Math.max(0, Math.round(delayMs + jitter));
}

function backoffDelay(baseDelayMs: number, maxDelayMs: number, attempt: number): number {
  const raw = baseDelayMs * 2 ** (attempt - 1);
  return Math.min(maxDelayMs, raw);
}

export async function retry<T>(work: () => Promise<T>, options: RetryOptions = {}): Promise<T> {
  const attempts = options.attempts ?? defaultRetryOptions.attempts;
  const baseDelayMs = options.baseDelayMs ?? defaultRetryOptions.baseDelayMs;
  const maxDelayMs = options.maxDelayMs ?? defaultRetryOptions.maxDelayMs;
  const jitterRatio = options.jitterRatio ?? defaultRetryOptions.jitterRatio;

  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await work();
    } catch (error) {
      lastError = error;

      if (attempt === attempts) {
        break;
      }

      if (options.shouldRetry && !options.shouldRetry(error, attempt)) {
        throw error;
      }

      const delay = backoffDelay(baseDelayMs, maxDelayMs, attempt);
      await sleep(withJitter(delay, jitterRatio));
    }
  }

  throw lastError;
}
