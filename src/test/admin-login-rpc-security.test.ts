import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authenticate: vi.fn(async () => ({ status: "unavailable" })),
  createClient: vi.fn(() => ({})),
}));

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validate = (data: unknown) => data;
    const builder = {
      middleware: () => builder,
      inputValidator: (validator: typeof validate) => { validate = validator; return builder; },
      handler: (handler: (ctx: { data: unknown }) => unknown) =>
        async (options: { data: unknown }) => handler({ data: validate(options.data) }),
    };
    return builder;
  },
}));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@tanstack/react-start/server", () => ({
  setResponseHeader: vi.fn(),
  getRequestIP: vi.fn(() => "203.0.113.10"),
}));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {} }));
vi.mock("@/lib/admin-login.server", () => ({
  authenticatePassword: mocks.authenticate,
  createPasswordAuthClient: mocks.createClient,
}));

import * as adminFunctions from "@/lib/admin.functions";

describe("Sign-in server function boundary", () => {
  beforeEach(() => vi.clearAllMocks());

  it("does not expose arbitrary attempt writes or lockout lookups", () => {
    expect("recordLoginAttempt" in adminFunctions).toBe(false);
    expect("checkLoginLockout" in adminFunctions).toBe(false);
  });

  it.each([
    { identifier: "victim@example.com", success: true },
    { identifier: "victim@example.com", success: false },
    { email: "victim@example.com", password: "test", success: true },
    { email: "invalid", password: "test" },
    { email: "victim@example.com", password: "" },
  ])("rejects forged outcomes or invalid credentials before privileged access", async (data) => {
    await expect(adminFunctions.signInAdmin({ data: data as { email: string; password: string } })).rejects.toThrow();
    expect(mocks.authenticate).not.toHaveBeenCalled();
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("passes credentials to server-side authentication without a caller-chosen result", async () => {
    const data = { email: "admin@example.com", password: "test-password" };
    await adminFunctions.signInAdmin({ data });
    expect(mocks.authenticate).toHaveBeenCalledWith(data, {}, {}, "203.0.113.10");
  });
});