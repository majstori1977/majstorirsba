import { describe, expect, it } from "vitest";
import { buildEmergencyCatalog, searchEmergencyCatalog } from "@/lib/emergency";
import type { CatalogService } from "@/data/catalog";

const svc = (service_no: number, name: string): CatalogService =>
  ({ service_no, name, description: `${name} opis`, slug: `s-${service_no}`, category_id: 1 }) as CatalogService;
const prov = (id: string, name: string) => ({
  id, name, phone: null, viber: null, whatsapp: null, email: null, website: null, address: null,
  service_area: null, notes: null, photo_url: null, provider_type: "firma", gallery_urls: [],
});
const services = [svc(1, "Vodoinstalaterske usluge"), svc(7, "Elektroinstalacije"), svc(15, "Odgušenje kanalizacije")];
const providers = [prov("a", "Firma A"), prov("b", "Firma B")];
// Only flagged links are passed: Firma A has 01 and 15 flagged, not 07.
const links = [
  { provider_id: "a", service_no: 1, featured_position: null },
  { provider_id: "a", service_no: 15, featured_position: null },
  { provider_id: "b", service_no: 1, featured_position: null },
];

describe("Hitne intervencije 0–24", () => {
  it("shows only services with flagged providers and counts them", () => {
    const groups = buildEmergencyCatalog(services, providers, links);
    expect(groups.map((g) => g.service.service_no)).toEqual([1, 15]);
    expect(groups[0]?.providers.length).toBe(2);
    expect(groups[1]?.providers.length).toBe(1);
  });

  it("ignores providers that are not active", () => {
    const groups = buildEmergencyCatalog(services, [prov("a", "Firma A")], links);
    expect(groups[0]?.providers.map((p) => p.id)).toEqual(["a"]);
  });

  it("searches by service number, name and provider name", () => {
    const groups = buildEmergencyCatalog(services, providers, links);
    expect(searchEmergencyCatalog(groups, "15").map((g) => g.service.service_no)).toEqual([15]);
    expect(searchEmergencyCatalog(groups, "kanaliz").map((g) => g.service.service_no)).toEqual([15]);
    expect(searchEmergencyCatalog(groups, "elektro")).toEqual([]);
    const byB = searchEmergencyCatalog(groups, "firma b");
    expect(byB.map((g) => g.service.service_no)).toEqual([1]);
    expect(byB[0]?.providers.map((p) => p.id)).toEqual(["b"]);
  });
});
