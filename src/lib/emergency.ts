import type { CatalogService } from "@/data/catalog";
import type { PublicProvider } from "@/lib/catalog.functions";
import { sortProvidersForService } from "@/lib/featured-providers";
import { searchProviders } from "@/lib/provider-search";

type BaseProvider = Omit<PublicProvider, "service_nos" | "featured_position">;
type EmergencyLink = { provider_id: string; service_no: number; featured_position: number | null };

export interface EmergencyServiceGroup {
  service: CatalogService;
  providers: PublicProvider[];
}

/** Only services with at least one active provider flagged 0–24, each counting distinct providers. */
export function buildEmergencyCatalog(
  services: readonly CatalogService[],
  providers: readonly BaseProvider[],
  links: readonly EmergencyLink[],
): EmergencyServiceGroup[] {
  const byId = new Map(providers.map((p) => [p.id, p]));
  const groups: EmergencyServiceGroup[] = [];
  for (const service of services) {
    const seen = new Set<string>();
    const list: PublicProvider[] = [];
    for (const link of links) {
      if (link.service_no !== service.service_no || seen.has(link.provider_id)) continue;
      const provider = byId.get(link.provider_id);
      if (!provider) continue;
      seen.add(link.provider_id);
      list.push({
        ...provider,
        service_nos: [service.service_no],
        featured_position: link.featured_position,
      });
    }
    if (list.length > 0) groups.push({ service, providers: sortProvidersForService(list) });
  }
  return groups;
}

function normalize(value: string): string {
  return value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/** A service match keeps all its 0–24 providers; otherwise only matching 0–24 providers remain. */
export function searchEmergencyCatalog(
  groups: readonly EmergencyServiceGroup[],
  query: string,
): EmergencyServiceGroup[] {
  const q = normalize(query);
  if (q.length === 0) return [...groups];
  const result: EmergencyServiceGroup[] = [];
  for (const group of groups) {
    const s = group.service;
    const serviceMatch =
      String(s.service_no) === q ||
      [String(s.service_no).padStart(2, "0"), s.name, s.description].some((v) =>
        normalize(v).includes(q),
      );
    if (serviceMatch) {
      result.push(group);
      continue;
    }
    const providers = searchProviders(group.providers, [], q);
    if (providers.length > 0) result.push({ service: s, providers });
  }
  return result;
}
