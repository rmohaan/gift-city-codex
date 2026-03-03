import { describe, expect, it } from "vitest";
import { authenticateUser, createSessionToken, parseSessionToken } from "@/lib/server/auth";

describe("auth service", () => {
  it("authenticates valid mock user", () => {
    const user = authenticateUser("ops.admin@giftifsc.mock", "Pass@1234");
    expect(user).not.toBeNull();
    expect(user?.role).toBe("OPS_ADMIN");
  });

  it("rejects invalid credentials", () => {
    const user = authenticateUser("ops.admin@giftifsc.mock", "wrong");
    expect(user).toBeNull();
  });

  it("creates and parses session token", () => {
    const user = authenticateUser("ops.admin@giftifsc.mock", "Pass@1234");
    if (!user) {
      throw new Error("Expected user");
    }

    const token = createSessionToken(user);
    const parsed = parseSessionToken(token);

    expect(parsed?.id).toBe(user.id);
    expect(parsed?.email).toBe(user.email);
  });
});
