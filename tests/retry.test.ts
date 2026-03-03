import { describe, expect, it, vi } from "vitest";
import { retry } from "@/lib/retry";

describe("retry", () => {
  it("retries and eventually succeeds", async () => {
    let attempts = 0;
    const result = await retry(
      async () => {
        attempts += 1;
        if (attempts < 3) {
          throw new Error("temporary");
        }
        return "ok";
      },
      { attempts: 4, baseDelayMs: 1, maxDelayMs: 2, jitterRatio: 0 },
    );

    expect(result).toBe("ok");
    expect(attempts).toBe(3);
  });

  it("stops retry when shouldRetry returns false", async () => {
    const work = vi.fn(async () => {
      throw new Error("fatal");
    });

    await expect(
      retry(work, {
        attempts: 4,
        baseDelayMs: 1,
        maxDelayMs: 2,
        jitterRatio: 0,
        shouldRetry: () => false,
      }),
    ).rejects.toThrow("fatal");

    expect(work).toHaveBeenCalledTimes(1);
  });
});
