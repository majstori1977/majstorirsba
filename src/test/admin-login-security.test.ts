import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { authenticatePassword } from "@/lib/admin-login.server";

const now = Date.parse("2026-12-17T08:00:00Z");
const credentials = { email: "Admin@Example.com", password: "test-password" };
const attemptScope = "203.0.113.10";

function clients(options: {
  count?: number;
  until?: string | null;
  authError?: { code: string } | null;
  email?: string;
  hasSession?: boolean;
  readError?: boolean;
  writeError?: boolean;
} = {}) {
  const deletion = vi.fn(() => ({ eq: deleteFilter }));
  const deleteFilter = vi.fn(async () => ({ error: options.writeError ? {} : null }));
  const selectEq = vi.fn((_column: string, _identifier: string) => ({ maybeSingle: async () => ({
    data: { failed_count: options.count ?? 0, locked_until: options.until ?? null },
    error: options.readError ? {} : null,
  }) }));
  const upsert = vi.fn(async () => ({ error: options.writeError ? {} : null }));
  const signIn = vi.fn(async () => ({
    data: {
      user: { email: options.email ?? "admin@example.com" },
      session: options.hasSession === false ? null : { access_token: "test-access", refresh_token: "test-refresh" },
    },
    error: options.authError ?? null,
  }));
  const admin = {
    from: vi.fn(() => ({
      select: () => ({ eq: selectEq }),
      delete: deletion,
      upsert,
    })),
  } as unknown as SupabaseClient<Database>;
  const auth = { auth: { signInWithPassword: signIn } } as unknown as SupabaseClient<Database>;
  return { admin, auth, signIn, deletion, deleteFilter, selectEq, upsert };
}

describe("Server-verified sign-in attempts", () => {
  beforeEach(() => vi.clearAllMocks());

  it("clears attempts only after successful authentication of the same email", async () => {
    const c = clients();
    expect(await authenticatePassword(credentials, c.auth, c.admin, attemptScope, now)).toEqual({
      status: "success", session: { access_token: "test-access", refresh_token: "test-refresh" },
    });
    expect(c.signIn).toHaveBeenCalledWith({ email: "admin@example.com", password: credentials.password });
    expect(c.deleteFilter).toHaveBeenCalledWith("identifier", expect.stringMatching(/^[a-f0-9]{64}$/));
    expect(c.upsert).not.toHaveBeenCalled();
  });

  it("does not clear attempts when the authenticated identity differs", async () => {
    const c = clients({ email: "other@example.com" });
    expect(await authenticatePassword(credentials, c.auth, c.admin, attemptScope, now)).toEqual({ status: "unavailable" });
    expect(c.deletion).not.toHaveBeenCalled();
    expect(c.upsert).not.toHaveBeenCalled();
  });

  it("does not trust an unverified success without a session", async () => {
    const c = clients({ hasSession: false });
    expect(await authenticatePassword(credentials, c.auth, c.admin, attemptScope, now)).toEqual({ status: "unavailable" });
    expect(c.deletion).not.toHaveBeenCalled();
    expect(c.upsert).not.toHaveBeenCalled();
  });

  it("records only a password failure actually returned by Supabase Auth", async () => {
    const c = clients({ authError: { code: "invalid_credentials" }, count: 2 });
    expect(await authenticatePassword(credentials, c.auth, c.admin, attemptScope, now)).toEqual({ status: "failed", failedCount: 3, locked: false });
    expect(c.deletion).not.toHaveBeenCalled();
    expect(c.upsert).toHaveBeenCalledWith({
      identifier: expect.stringMatching(/^[a-f0-9]{64}$/), failed_count: 3, locked_until: null, updated_at: new Date(now).toISOString(),
    });
  });

  it("preserves the five-attempt, fifteen-minute lockout", async () => {
    const c = clients({ authError: { code: "invalid_credentials" }, count: 4 });
    expect(await authenticatePassword(credentials, c.auth, c.admin, attemptScope, now)).toEqual({ status: "failed", failedCount: 5, locked: true });
    expect(c.upsert).toHaveBeenCalledWith(expect.objectContaining({ locked_until: new Date(now + 15 * 60000).toISOString() }));
  });

  it("does not authenticate or modify an actively locked account", async () => {
    const c = clients({ until: new Date(now + 2 * 60000).toISOString() });
    expect(await authenticatePassword(credentials, c.auth, c.admin, attemptScope, now)).toEqual({ status: "locked", remainingMinutes: 2 });
    expect(c.signIn).not.toHaveBeenCalled();
    expect(c.deletion).not.toHaveBeenCalled();
    expect(c.upsert).not.toHaveBeenCalled();
  });

  it("does not count infrastructure failures as bad passwords", async () => {
    const c = clients({ authError: { code: "unexpected_failure" } });
    expect(await authenticatePassword(credentials, c.auth, c.admin, attemptScope, now)).toEqual({ status: "unavailable" });
    expect(c.deletion).not.toHaveBeenCalled();
    expect(c.upsert).not.toHaveBeenCalled();
  });

  it("fails closed if the attempt record cannot be read", async () => {
    const c = clients({ readError: true });
    expect(await authenticatePassword(credentials, c.auth, c.admin, attemptScope, now)).toEqual({ status: "unavailable" });
    expect(c.signIn).not.toHaveBeenCalled();
  });

  it("does not return a session if the required deletion fails", async () => {
    const c = clients({ writeError: true });
    expect(await authenticatePassword(credentials, c.auth, c.admin, attemptScope, now)).toEqual({ status: "unavailable" });
  });

  it("uses different private lockout records for different request sources", async () => {
    const first = clients({ authError: { code: "invalid_credentials" } });
    const second = clients({ authError: { code: "invalid_credentials" } });
    await authenticatePassword(credentials, first.auth, first.admin, "source-a", now);
    await authenticatePassword(credentials, second.auth, second.admin, "source-b", now);
    const firstIdentifier = first.selectEq.mock.calls[0]?.[1];
    const secondIdentifier = second.selectEq.mock.calls[0]?.[1];
    expect(firstIdentifier).toMatch(/^[a-f0-9]{64}$/);
    expect(secondIdentifier).toMatch(/^[a-f0-9]{64}$/);
    expect(firstIdentifier).not.toBe(secondIdentifier);
    expect(firstIdentifier).not.toContain(credentials.email.toLowerCase());
  });
});