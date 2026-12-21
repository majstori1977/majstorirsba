import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  provider: { id: "provider-1" } as { id: string } | null,
  recent: [] as { id: number }[],
  event: { providerId: "provider-1", eventHash: "a".repeat(64) } as { providerId: string; eventHash: string } | null,
  insert: vi.fn(async () => ({ error: null })),
  filters: vi.fn(),
  verify: vi.fn(),
}));

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validate = (data: unknown) => data;
    const builder = {
      inputValidator: (validator: typeof validate) => {
        validate = validator;
        return builder;
      },
      handler: (handler: (ctx: { data: unknown }) => unknown) =>
        async (options: { data: unknown }) => handler({ data: validate(options.data) }),
    };
    return builder;
  },
}));

vi.mock("@/lib/provider-events.server", () => ({
  verifyProviderEventToken: state.verify,
}));

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: (table: string) => {
      const chain = {
        select: () => chain,
        eq: () => chain,
        is: () => chain,
        or: (filter: string) => { state.filters(filter); return chain; },
        limit: async () => ({ data: state.recent }),
        maybeSingle: async () => ({ data: state.provider }),
        insert: state.insert,
      };
      if (!["providers", "provider_events"].includes(table)) throw new Error("Unexpected table");
      return chain;
    },
  },
}));

import { trackProviderEvent } from "@/lib/catalog.functions";

const input = { token: "server-issued-token", eventType: "profile_view" as const };

describe("Public provider event security", () => {
  beforeEach(() => {
    state.provider = { id: "provider-1" };
    state.recent = [];
    state.event = { providerId: "provider-1", eventHash: "a".repeat(64) };
    state.insert.mockClear();
    state.filters.mockClear();
    state.verify.mockReset().mockImplementation(async () => state.event);
  });

  it("accepts only a server-verified provider and event hash", async () => {
    expect(await trackProviderEvent({ data: input })).toEqual({ accepted: true });
    expect(state.verify).toHaveBeenCalledWith(input.token, input.eventType);
    expect(state.insert).toHaveBeenCalledWith({
      provider_id: "provider-1",
      event_type: "profile_view",
      session_hash: "a".repeat(64),
    });
  });

  it("does not reveal or insert an invalid token", async () => {
    state.event = null;
    expect(await trackProviderEvent({ data: input })).toEqual({ accepted: true });
    expect(state.insert).not.toHaveBeenCalled();
  });

  it("does not reveal or duplicate an existing token event", async () => {
    state.recent = [{ id: 12 }];
    expect(await trackProviderEvent({ data: input })).toEqual({ accepted: true });
    expect(state.insert).not.toHaveBeenCalled();
  });

  it("does not expose whether an unavailable provider exists", async () => {
    state.provider = null;
    expect(await trackProviderEvent({ data: input })).toEqual({ accepted: true });
    expect(state.insert).not.toHaveBeenCalled();
  });

  it("restricts tracking to non-expired provider memberships", async () => {
    await trackProviderEvent({ data: input });
    expect(state.filters).toHaveBeenCalledWith(expect.stringMatching(/^membership_expires_at\.is\.null,membership_expires_at\.gt\./));
  });

  it.each([
    { ...input, eventType: "admin_login" },
    { ...input, token: "" },
    { ...input, token: "x".repeat(2049) },
    { ...input, providerId: "caller-chosen", sessionHash: "caller-chosen" },
  ])("rejects invalid or caller-identity input before writing", async (data) => {
    await expect(trackProviderEvent({ data: data as typeof input })).rejects.toThrow();
    expect(state.verify).not.toHaveBeenCalled();
    expect(state.insert).not.toHaveBeenCalled();
  });
});
