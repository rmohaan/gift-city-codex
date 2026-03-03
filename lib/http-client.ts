import { retry } from "@/lib/retry";

interface JsonResponse<T> {
  data?: T;
  error?: string;
}

export async function apiFetchJson<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const response = await retry(
    async () => {
      const res = await fetch(input, init);
      if (!res.ok && res.status >= 500) {
        throw new Error(`Transient API failure: ${res.status}`);
      }
      return res;
    },
    {
      attempts: 4,
      baseDelayMs: 150,
      maxDelayMs: 2000,
      shouldRetry: (error) =>
        error instanceof Error && (error.message.includes("Transient API failure") || error.message.includes("fetch")),
    },
  );

  const payload = (await response.json()) as JsonResponse<T>;

  if (!response.ok) {
    throw new Error(payload.error ?? `Request failed with status ${response.status}`);
  }

  if (payload.data === undefined) {
    throw new Error("Malformed API response: missing data field");
  }

  return payload.data;
}
