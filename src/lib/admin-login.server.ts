import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

type LoginResult =
  | { status: "success"; session: { access_token: string; refresh_token: string } }
  | { status: "locked"; remainingMinutes: number }
  | { status: "failed"; failedCount: number; locked: boolean }
  | { status: "unavailable" };

export function createPasswordAuthClient(): SupabaseClient<Database> {
  const url = (process.env["SUPABASE_URL"] || "https://nmnbwvthvgkkfidvolwe.supabase.co");
  const key = (process.env["SUPABASE_PUBLISHABLE_KEY"] || "sb_publishable_a3HGQFr6VAsTcFkHbSXYIw_HNvZBxuH");
  if (!url || !key) throw new Error("Prijava trenutno nije dostupna.");
  // Isolated per request: never share or persist a user's session on the server.
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

async function loginAttemptIdentifier(email: string, attemptScope: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`${email}\n${attemptScope}`),
  );
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function authenticatePassword(
  credentials: { email: string; password: string },
  authClient: SupabaseClient<Database>,
  adminClient: SupabaseClient<Database>,
  attemptScope: string,
  now = Date.now(),
): Promise<LoginResult> {
  const key = credentials.email.trim().toLowerCase();
  const attemptIdentifier = await loginAttemptIdentifier(key, attemptScope);
  const { data: existing, error: readError } = await adminClient
    .from("admin_login_attempts")
    .select("failed_count,locked_until")
    .eq("identifier", attemptIdentifier)
    .maybeSingle();
  if (readError) return { status: "unavailable" };
  const remaining = existing?.locked_until ? new Date(existing.locked_until).getTime() - now : 0;
  if (remaining > 0) return { status: "locked", remainingMinutes: Math.ceil(remaining / 60000) };

  // Only Supabase Auth's actual result can cause a mutation. A browser cannot
  // submit a success flag, impersonate a result or clear somebody else's row.
  const { data, error } = await authClient.auth.signInWithPassword({
    email: key,
    password: credentials.password,
  });

  if (!error && data.session && data.user?.email?.toLowerCase() === key) {
    const { error: clearError } = await adminClient
      .from("admin_login_attempts")
      .delete()
      .eq("identifier", attemptIdentifier);
    if (clearError) return { status: "unavailable" };
    return {
      status: "success",
      session: { access_token: data.session.access_token, refresh_token: data.session.refresh_token },
    };
  }

  // Infrastructure failures and unverified responses must not change attempts.
  if (error?.code !== "invalid_credentials") return { status: "unavailable" };
  const count = (existing?.failed_count ?? 0) + 1;
  const locked = count >= 5;
  const { error: writeError } = await adminClient.from("admin_login_attempts").upsert({
    identifier: attemptIdentifier,
    failed_count: count,
    locked_until: locked ? new Date(now + 15 * 60000).toISOString() : null,
    updated_at: new Date(now).toISOString(),
  });
  if (writeError) return { status: "unavailable" };
  return { status: "failed", failedCount: count, locked };
}