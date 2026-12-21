import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { CATALOG_CATEGORIES, CATALOG_SERVICES } from "@/data/catalog";
import { sortProvidersForService } from "@/lib/featured-providers";
import { buildEmergencyCatalog } from "@/lib/emergency";
import type { Database } from "@/integrations/supabase/types";

export interface PublicProvider {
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
  trackingToken?: string;
  service_nos: number[];
  featured_position?: number | null;
}

function createPublicServerClient() {
  const url = (process.env["SUPABASE_URL"] || "https://nmnbwvthvgkkfidvolwe.supabase.co");
  const key = (process.env["SUPABASE_PUBLISHABLE_KEY"] || "sb_publishable_a3HGQFr6VAsTcFkHbSXYIw_HNvZBxuH");
  const isOpaque = key.startsWith("sb_");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    ...(isOpaque
      ? {
          global: {
            fetch: (input, init) => {
              const headers = new Headers(init?.headers);
              headers.delete("Authorization");
              headers.set("apikey", key);
              return fetch(input, { ...init, headers });
            },
          },
        }
      : {}),
  });
}

export const getPublicCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const sb = createPublicServerClient();
  const [{ data: providers }, { data: links }] = await Promise.all([
    sb
      .from("providers")
      .select(
        "id,name,phone,viber,whatsapp,email,website,address,service_area,notes,photo_url,provider_type,gallery_urls",
      )
      .order("name"),
    sb.from("provider_services").select("provider_id,service_no"),
  ]);

  const linkMap = new Map<string, number[]>();
  for (const row of links ?? []) {
    const arr = linkMap.get(row.provider_id) ?? [];
    arr.push(row.service_no);
    linkMap.set(row.provider_id, arr);
  }

  const { attachProviderEventTokens } = await import("@/lib/provider-events.server");
  const activeProviders: PublicProvider[] = await attachProviderEventTokens(
    (providers ?? []).map((p) => ({
      ...p,
      service_nos: linkMap.get(p.id) ?? [],
    })),
  );

  return {
    categories: CATALOG_CATEGORIES,
    services: CATALOG_SERVICES,
    providers: activeProviders,
  };
});

/** Services with at least one active provider flagged 0–24, each with only those providers. */
export const getEmergencyCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const sb = createPublicServerClient();
  const [{ data: providers }, { data: links }] = await Promise.all([
    sb
      .from("providers")
      .select(
        "id,name,phone,viber,whatsapp,email,website,address,service_area,notes,photo_url,provider_type,gallery_urls",
      )
      .order("name"),
    sb
      .from("provider_services")
      .select("provider_id,service_no,featured_position")
      .eq("emergency_24_7", true),
  ]);
  const { attachProviderEventTokens } = await import("@/lib/provider-events.server");
  const providersWithTokens = await attachProviderEventTokens(providers ?? []);
  return buildEmergencyCatalog(CATALOG_SERVICES, providersWithTokens, links ?? []);
});

export const getServiceBySlug = createServerFn({ method: "GET" })
  .inputValidator((input: { slug: string }) => input)
  .handler(async ({ data }) => {
    const service = CATALOG_SERVICES.find((s) => s.slug === data.slug) ?? null;
    if (!service) return null;
    const category = CATALOG_CATEGORIES.find((c) => c.id === service.category_id) ?? null;

    const sb = createPublicServerClient();
    const { data: links } = await sb
      .from("provider_services")
      .select("provider_id,featured_position")
      .eq("service_no", service.service_no);

    const featuredByProvider = new Map(
      (links ?? []).map((link) => [link.provider_id, link.featured_position]),
    );
    const ids = (links ?? []).map((l) => l.provider_id);
    let providers: PublicProvider[] = [];
    if (ids.length > 0) {
      const { data: rows } = await sb
        .from("providers")
        .select(
          "id,name,phone,viber,whatsapp,email,website,address,service_area,notes,photo_url,provider_type,gallery_urls",
        )
        .in("id", ids)
        .order("name");
      const { attachProviderEventTokens } = await import("@/lib/provider-events.server");
      providers = await attachProviderEventTokens(sortProvidersForService(
        (rows ?? []).map((p) => ({
          ...p,
          service_nos: [service.service_no],
          featured_position: featuredByProvider.get(p.id) ?? null,
        })),
      ));
    }

    return { service, category, providers };
  });

export const getProviderById = createServerFn({ method: "GET" })
  .inputValidator((input: { id: string }) => input)
  .handler(async ({ data }) => {
    const sb = createPublicServerClient();
    const [{ data: provider }, { data: links }] = await Promise.all([
      sb
        .from("providers")
        .select(
          "id,name,phone,viber,whatsapp,email,website,address,service_area,notes,photo_url,provider_type,gallery_urls",
        )
        .eq("id", data.id)
        .maybeSingle(),
      sb.from("provider_services").select("service_no").eq("provider_id", data.id),
    ]);
    if (!provider) return null;
    const { attachProviderEventTokens } = await import("@/lib/provider-events.server");
    const [providerWithToken] = await attachProviderEventTokens([provider]);
    if (!providerWithToken) return null;
    const serviceNos = (links ?? []).map((l) => l.service_no);
    const services = CATALOG_SERVICES.filter((s) => serviceNos.includes(s.service_no));
    return { provider: { ...providerWithToken, service_nos: serviceNos }, services };
  });

export const trackProviderEvent = createServerFn({ method: "POST" })
  .inputValidator(
    (input: unknown) => z.object({
      token: z.string().min(1).max(2048),
      eventType: z.enum(["profile_view", "call_click"]),
    }).strict().parse(input),
  )
  .handler(async ({ data }) => {
    // Invalid, expired, duplicate and accepted events share one response.
    const acknowledgement = { accepted: true };
    const { verifyProviderEventToken } = await import("@/lib/provider-events.server");
    const event = await verifyProviderEventToken(data.token, data.eventType);
    if (!event) return acknowledgement;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: prov } = await supabaseAdmin
      .from("providers")
      .select("id")
      .eq("id", event.providerId)
      .is("deleted_at", null)
      .or(`membership_expires_at.is.null,membership_expires_at.gt.${new Date().toISOString()}`)
      .maybeSingle();
    if (!prov) return acknowledgement;

    // A token can record each event type only once; the browser cannot choose
    // the provider, visitor identity or stored deduplication key.
    const { data: recent } = await supabaseAdmin
      .from("provider_events")
      .select("id")
      .eq("provider_id", event.providerId)
      .eq("event_type", data.eventType)
      .eq("session_hash", event.eventHash)
      .limit(1);

    if (recent && recent.length > 0) return acknowledgement;

    await supabaseAdmin.from("provider_events").insert({
      provider_id: event.providerId,
      event_type: data.eventType,
      session_hash: event.eventHash,
    });

    return acknowledgement;
  });
