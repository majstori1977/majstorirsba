import { describe, expect, it } from "vitest";
import { searchProviders } from "@/lib/provider-search";

const providers = [
  { name: "Marko", phone: "065123456", service_area: "Laktaši", notes: "Hitne intervencije", service_nos: [7] },
  { name: "Petar", phone: null, service_area: null, notes: null, service_nos: [8] },
];
const services = [
  { service_no: 7, name: "Keramičarski radovi", description: "Postavljanje pločica i sanacija kupatila" },
  { service_no: 8, name: "Električarski radovi", description: "Popravke instalacija" },
];
const names = (query: string) => searchProviders(providers, services, query).map((p) => p.name);

describe("Provider search", () => {
  it("starts after two characters, not one", () => {
    expect(names("k")).toEqual([]);
    expect(names("ke")).toEqual(["Marko", "Petar"]);
    expect(names(" k ")).toEqual([]);
  });
  it("searches provider names", () => expect(names("ma")).toEqual(["Marko"]));
  it("searches phone numbers", () => expect(names("065")).toEqual(["Marko"]));
  it("searches service areas", () => expect(names("laktaši")).toEqual(["Marko"]));
  it("searches provider descriptions", () => expect(names("intervencije")).toEqual(["Marko"]));
  it("searches assigned service names only", () => expect(names("ele")).toEqual(["Petar"]));
  it("searches text inside assigned service descriptions", () => expect(names("sanacija")).toEqual(["Marko"]));
  it("searches zero-padded service numbers", () => expect(names("07")).toEqual(["Marko"]));
  it("returns no providers for unrelated text", () => expect(names("nepostojece")).toEqual([]));
});