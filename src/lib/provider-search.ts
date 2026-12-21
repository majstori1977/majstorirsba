import type { CatalogService } from "@/data/catalog";
import type { PublicProvider } from "@/lib/catalog.functions";

type SearchableProvider = Pick<PublicProvider, "name" | "phone" | "service_area" | "notes" | "service_nos">;
type SearchableService = Pick<CatalogService, "service_no" | "name" | "description">;

function normalize(value: string): string {
  return value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/** Only services assigned to this provider participate in matching. */
export function searchProviders<T extends SearchableProvider>(
  providers: readonly T[],
  services: readonly SearchableService[],
  query: string,
): T[] {
  const q = normalize(query);
  if (q.length < 2) return [];

  const matchedServiceNos = new Set(
    services
      .filter((service) =>
        [String(service.service_no).padStart(2, "0"), service.name, service.description]
          .some((value) => normalize(value).includes(q)),
      )
      .map((service) => service.service_no),
  );

  return providers.filter((provider) =>
    [provider.name, provider.phone, provider.service_area, provider.notes]
      .some((value) => normalize(value ?? "").includes(q)) ||
    provider.service_nos.some((serviceNo) => matchedServiceNos.has(serviceNo)),
  );
}