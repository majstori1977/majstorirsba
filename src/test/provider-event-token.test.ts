import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { issueProviderEventToken, verifyProviderEventToken } from "@/lib/provider-events.server";

describe("Provider event tokens", () => {
  beforeEach(() => {
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "unit-test-signing-key-not-a-real-secret");
    vi.useRealTimers();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it("binds the provider and produces a server-derived event hash", async () => {
    const token = await issueProviderEventToken("provider-1");
    const event = await verifyProviderEventToken(token, "profile_view");
    expect(event?.providerId).toBe("provider-1");
    expect(event?.eventHash).toMatch(/^[a-f0-9]{64}$/);
    expect((await verifyProviderEventToken(token, "profile_view"))?.eventHash).toBe(event?.eventHash);
    expect((await verifyProviderEventToken(token, "call_click"))?.eventHash).not.toBe(event?.eventHash);
  });

  it("rejects a forged or altered token", async () => {
    const token = await issueProviderEventToken("provider-1");
    const replacement = token[0] === "a" ? "b" : "a";
    const altered = `${replacement}${token.slice(1)}`;
    expect(await verifyProviderEventToken(altered, "profile_view")).toBeNull();
    expect(await verifyProviderEventToken(`${token}.extra`, "profile_view")).toBeNull();
  });

  it("rejects an expired token", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-17T08:00:00Z"));
    const token = await issueProviderEventToken("provider-1");
    vi.setSystemTime(new Date("2026-12-17T10:00:00Z"));
    expect(await verifyProviderEventToken(token, "profile_view")).toBeNull();
  });
});
