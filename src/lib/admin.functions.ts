import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { CATALOG_CATEGORIES, CATALOG_SERVICES } from "@/data/catalog";
import { normalizeProviderType } from "@/lib/provider-types";
import { isValidFeaturedPosition } from "@/lib/featured-providers";
import type { Database } from "@/integrations/supabase/types";

export interface AdminProvider {
  id: string;
  name: string;
  phone: string | null;
  viber: string | null;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  service_area: string | null;
  notes: string | null;
  photo_url: string | null;
  provider_type: string;
  gallery_urls: string[];
  membership_expires_at: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  service_nos: number[];
  featured_positions: Record<string, number>;
  emergency_service_nos: number[];
}

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function assertAdmin(supabase: SupabaseClient<Database>, userId: string) {
  const { data, error } = await supabase.rpc("has_role", {
    _user_id: userId,
    _role: "admin",
  });
  if (error || !data) {
    throw new Error("Nemate administratorska ovlaštenja.");
  }
}

export const signInAdmin = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({
    email: z.string().trim().email().max(254),
    password: z.string().min(1).max(4096),
  }).strict().parse(input))
  .handler(async ({ data }) => {
    const { getRequestIP, setResponseHeader } = await import("@tanstack/react-start/server");
    setResponseHeader("Cache-Control", "no-store");
    const { authenticatePassword, createPasswordAuthClient } = await import("@/lib/admin-login.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const attemptScope = getRequestIP({ xForwardedFor: true }) || crypto.randomUUID();
    return authenticatePassword(data, createPasswordAuthClient(), supabaseAdmin, attemptScope);
  });

export const verifyAdminAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    return { isAdmin: Boolean(data), userId: context.userId };
  });

export const getAdminDashboardData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const [{ data: providers }, { data: links }, { count: serviceCount }] = await Promise.all([
      context.supabase.from("providers").select("*").order("name"),
      context.supabase.from("provider_services").select("provider_id,service_no,featured_position,emergency_24_7"),
      context.supabase.from("services").select("service_no", { count: "exact", head: true }),
    ]);

    const linkMap = new Map<string, number[]>();
    const featuredMap = new Map<string, Record<string, number>>();
    const emergencyMap = new Map<string, number[]>();
    for (const row of links ?? []) {
      if (row.emergency_24_7) {
        const em = emergencyMap.get(row.provider_id) ?? [];
        em.push(row.service_no);
        emergencyMap.set(row.provider_id, em);
      }
      const arr = linkMap.get(row.provider_id) ?? [];
      arr.push(row.service_no);
      linkMap.set(row.provider_id, arr);
      if (row.featured_position !== null) {
        const positions = featuredMap.get(row.provider_id) ?? {};
        positions[String(row.service_no)] = row.featured_position;
        featuredMap.set(row.provider_id, positions);
      }
    }

    const list: AdminProvider[] = (providers ?? []).map((p) => ({
      ...p,
      service_nos: linkMap.get(p.id) ?? [],
      featured_positions: featuredMap.get(p.id) ?? {},
      emergency_service_nos: emergencyMap.get(p.id) ?? [],
    }));

    return {
      providers: list,
      catalogSynced: (serviceCount ?? 0) >= 220,
    };
  });

export const syncCatalogToDb = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("categories").upsert(CATALOG_CATEGORIES, { onConflict: "id" });
    await supabaseAdmin.from("services").upsert(CATALOG_SERVICES, { onConflict: "service_no" });
    return { synced: CATALOG_SERVICES.length };
  });

export const saveAdminProvider = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      id?: string;
      name: string;
      phone?: string | null;
      viber?: string | null;
      whatsapp?: string | null;
      email?: string | null;
      website?: string | null;
      address?: string | null;
      service_area?: string | null;
      notes?: string | null;
      photo_url?: string | null;
      membership_expires_at?: string | null;
      provider_type?: string | null;
      gallery_urls?: string[];
      service_nos: number[];
      emergency_service_nos?: number[];
    }) => input,
  )
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const name = data.name.trim();
    if (!name) throw new Error("Naziv majstora je obavezan.");

    // Ensure catalog exists in DB before linking services
    const { count: serviceCount } = await context.supabase
      .from("services")
      .select("service_no", { count: "exact", head: true });
    if ((serviceCount ?? 0) < 220) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin.from("categories").upsert(CATALOG_CATEGORIES, { onConflict: "id" });
      await supabaseAdmin.from("services").upsert(CATALOG_SERVICES, { onConflict: "service_no" });
    }

    const id = data.id?.trim() || `majstor-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();

    const { error: upsertErr } = await context.supabase.from("providers").upsert({
      id,
      name,
      phone: data.phone?.trim() || null,
      viber: data.viber?.trim() || null,
      whatsapp: data.whatsapp?.trim() || null,
      email: data.email?.trim() || null,
      website: data.website?.trim() || null,
      address: data.address?.trim() || null,
      service_area: data.service_area?.trim() || null,
      notes: data.notes?.trim() || null,
      photo_url: data.photo_url?.trim() || null,
      membership_expires_at: data.membership_expires_at || null,
      provider_type: normalizeProviderType(data.provider_type),
      gallery_urls: (data.gallery_urls ?? [])
        .filter((u) => u.startsWith("/api/public/photos/"))
        .slice(0, 50),
      updated_at: now,
    });
    if (upsertErr) throw new Error(upsertErr.message);

    const uniqueNos = Array.from(new Set(data.service_nos)).filter((n) => n >= 1 && n <= 220);
    const { data: existingLinks, error: existingLinksError } = await context.supabase
      .from("provider_services")
      .select("service_no")
      .eq("provider_id", id);
    if (existingLinksError) throw new Error(existingLinksError.message);

    const existingNos = new Set((existingLinks ?? []).map((link) => link.service_no));
    const removedNos = [...existingNos].filter((serviceNo) => !uniqueNos.includes(serviceNo));
    const addedNos = uniqueNos.filter((serviceNo) => !existingNos.has(serviceNo));

    // Retained links are deliberately untouched so their featured positions survive edits.
    if (removedNos.length > 0) {
      const { error: deleteError } = await context.supabase
        .from("provider_services")
        .delete()
        .eq("provider_id", id)
        .in("service_no", removedNos);
      if (deleteError) throw new Error(deleteError.message);
    }
    if (addedNos.length > 0) {
      const { error: linkErr } = await context.supabase
        .from("provider_services")
        .insert(addedNos.map((service_no) => ({ provider_id: id, service_no })));
      if (linkErr) throw new Error(linkErr.message);
    }

    // Only the 0–24 flag is updated; links and featured positions stay as they are.
    if (uniqueNos.length > 0) {
      const emergencyNos = uniqueNos.filter((n) => (data.emergency_service_nos ?? []).includes(n));
      const regularNos = uniqueNos.filter((n) => !emergencyNos.includes(n));
      if (emergencyNos.length > 0) {
        const { error } = await context.supabase
          .from("provider_services")
          .update({ emergency_24_7: true })
          .eq("provider_id", id)
          .in("service_no", emergencyNos);
        if (error) throw new Error(error.message);
      }
      if (regularNos.length > 0) {
        const { error } = await context.supabase
          .from("provider_services")
          .update({ emergency_24_7: false })
          .eq("provider_id", id)
          .in("service_no", regularNos);
        if (error) throw new Error(error.message);
      }
    }

    return { id };
  });

export const setProviderFeaturedPosition = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      providerId: string;
      serviceNo: number;
      position: number | null;
      replace?: boolean;
    }) => input,
  )
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    if (data.position !== null && !isValidFeaturedPosition(data.position)) {
      throw new Error("Pozicija mora biti cijeli broj od 1 do 10.");
    }

    const { data: target, error: targetError } = await context.supabase
      .from("provider_services")
      .select("provider_id,service_no,featured_position")
      .eq("provider_id", data.providerId)
      .eq("service_no", data.serviceNo)
      .maybeSingle();
    if (targetError) throw new Error(targetError.message);
    if (!target) throw new Error("Ponuđač nije povezan sa odabranom uslugom.");
    if (target.featured_position === data.position) return { status: "unchanged" as const };

    if (data.position === null) {
      const { error } = await context.supabase
        .from("provider_services")
        .update({ featured_position: null })
        .eq("provider_id", data.providerId)
        .eq("service_no", data.serviceNo);
      if (error) throw new Error(error.message);
      return { status: "updated" as const };
    }

    const { data: occupant, error: occupantError } = await context.supabase
      .from("provider_services")
      .select("provider_id")
      .eq("service_no", data.serviceNo)
      .eq("featured_position", data.position)
      .neq("provider_id", data.providerId)
      .maybeSingle();
    if (occupantError) throw new Error(occupantError.message);
    if (occupant && !data.replace) {
      return { status: "occupied" as const, occupantId: occupant.provider_id };
    }

    if (occupant) {
      const { error: clearError } = await context.supabase
        .from("provider_services")
        .update({ featured_position: null })
        .eq("provider_id", occupant.provider_id)
        .eq("service_no", data.serviceNo)
        .eq("featured_position", data.position);
      if (clearError) throw new Error(clearError.message);
    }

    const { error: updateError } = await context.supabase
      .from("provider_services")
      .update({ featured_position: data.position })
      .eq("provider_id", data.providerId)
      .eq("service_no", data.serviceNo);

    if (updateError) {
      if (occupant) {
        await context.supabase
          .from("provider_services")
          .update({ featured_position: data.position })
          .eq("provider_id", occupant.provider_id)
          .eq("service_no", data.serviceNo)
          .is("featured_position", null);
      }
      if (updateError.code === "23505") {
        return { status: "occupied" as const, occupantId: occupant?.provider_id ?? null };
      }
      throw new Error(updateError.message);
    }

    return { status: "updated" as const };
  });

export const updateProviderArchiveState = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: { id: string; action: "soft_delete" | "restore" | "hard_delete" }) => input,
  )
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    if (data.action === "hard_delete") {
      await context.supabase.from("providers").delete().eq("id", data.id);
    } else if (data.action === "soft_delete") {
      await context.supabase
        .from("providers")
        .update({ deleted_at: new Date().toISOString(), updated_at: new Date().toISOString() })
        .eq("id", data.id);
    } else {
      await context.supabase
        .from("providers")
        .update({ deleted_at: null, updated_at: new Date().toISOString() })
        .eq("id", data.id);
    }
    return { ok: true };
  });

export const getAdminStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { from?: string; to?: string }) => input)
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);

    const [{ data: providers }, { data: events }] = await Promise.all([
      context.supabase
        .from("providers")
        .select("id,name,deleted_at,membership_expires_at")
        .order("name"),
      context.supabase.from("provider_events").select("provider_id,event_type,created_at"),
    ]);

    const now = Date.now();
    const d7 = now - 7 * 86400 * 1000;
    const d30 = now - 30 * 86400 * 1000;
    const fromMs = data.from ? new Date(data.from).getTime() : null;
    const toMs = data.to ? new Date(`${data.to}T23:59:59.999Z`).getTime() : null;

    const map = new Map<
      string,
      {
        provider_id: string;
        name: string;
        total_views: number;
        total_calls: number;
        views_7d: number;
        calls_7d: number;
        views_30d: number;
        calls_30d: number;
        views_range: number;
        calls_range: number;
      }
    >();

    for (const p of providers ?? []) {
      map.set(p.id, {
        provider_id: p.id,
        name: p.name,
        total_views: 0,
        total_calls: 0,
        views_7d: 0,
        calls_7d: 0,
        views_30d: 0,
        calls_30d: 0,
        views_range: 0,
        calls_range: 0,
      });
    }

    for (const ev of events ?? []) {
      const rec = map.get(ev.provider_id);
      if (!rec) continue;
      const ts = new Date(ev.created_at).getTime();
      const isView = ev.event_type === "profile_view";
      if (isView) rec.total_views++;
      else rec.total_calls++;
      if (ts >= d7) {
        if (isView) rec.views_7d++;
        else rec.calls_7d++;
      }
      if (ts >= d30) {
        if (isView) rec.views_30d++;
        else rec.calls_30d++;
      }
      if ((!fromMs || ts >= fromMs) && (!toMs || ts <= toMs)) {
        if (isView) rec.views_range++;
        else rec.calls_range++;
      }
    }

    return Array.from(map.values());
  });

export const generateRecoveryCodes = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const codes: string[] = [];
    const rows: { user_id: string; code_hash: string }[] = [];
    for (let i = 0; i < 8; i++) {
      const part1 = crypto.randomUUID().replace(/-/g, "").slice(0, 4).toUpperCase();
      const part2 = crypto.randomUUID().replace(/-/g, "").slice(0, 4).toUpperCase();
      const code = `${part1}-${part2}`;
      codes.push(code);
      rows.push({ user_id: context.userId, code_hash: await sha256Hex(code) });
    }

    await supabaseAdmin.from("admin_recovery_codes").delete().eq("user_id", context.userId);
    await supabaseAdmin.from("admin_recovery_codes").insert(rows);

    return { codes };
  });

export const verifyRecoveryCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { code: string }) => input)
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const normalized = data.code.trim().toUpperCase();
    const hash = await sha256Hex(normalized);

    const { data: match } = await supabaseAdmin
      .from("admin_recovery_codes")
      .select("id")
      .eq("user_id", context.userId)
      .eq("code_hash", hash)
      .is("used_at", null)
      .maybeSingle();

    if (!match) return { valid: false };

    await supabaseAdmin
      .from("admin_recovery_codes")
      .update({ used_at: new Date().toISOString() })
      .eq("id", match.id);

    return { valid: true };
  });
