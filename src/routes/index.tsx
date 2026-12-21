import { PROVIDER_TYPES, countLabel, emptyCounts, formatServiceNo, normalizeProviderType } from "@/lib/provider-types";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { Search, Home, Trees, ShieldCheck, Building2 } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { getPublicCatalog } from "@/lib/catalog.functions";
import { searchProviders } from "@/lib/provider-search";

const catalogQueryOptions = queryOptions({
  queryKey: ["public-catalog"],
  queryFn: () => getPublicCatalog(),
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Majstori.rs.ba — Katalog majstora, izvođača radova i firmi" },
      {
        name: "description",
        content:
          "Pretražite 220 usluga u četiri kategorije ili pronađite majstore, izvođače i firme prema nazivu, broju usluge ili području rada u Banjoj Luci i okolini.",
      },
      { property: "og:title", content: "Majstori.rs.ba — Katalog majstora, izvođača radova i firmi" },
      {
        property: "og:description",
        content: "220 usluga u četiri kategorije — majstori, izvođači radova i firme u Banjoj Luci i okolini.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  component: Index,
});

const CATEGORY_ICONS: Record<number, typeof Home> = {
  1: Home,
  2: Trees,
  3: ShieldCheck,
  4: Building2,
};

function Index() {
  const { data } = useSuspenseQuery(catalogQueryOptions);
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const matchedServices = useMemo(() => {
    if (!q) return [];
    return data.services
      .filter(
        (s) =>
          String(s.service_no) === q ||
          s.name.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q),
      )
      .slice(0, 8);
  }, [data.services, q]);

  const matchedProviders = useMemo(() => {
    return searchProviders(data.providers, data.services, q).slice(0, 6);
  }, [data.providers, data.services, q]);

  return (
    <PublicShell title="Početna strana">
      <section className="hero-gradient rounded-2xl px-6 py-8 text-primary-foreground md:px-8 md:py-10">
        <small className="block text-[11px] font-bold tracking-widest uppercase text-primary-foreground/75">
          WWW.MAJSTORI.RS.BA • BANJA LUKA I OKOLINA
        </small>
        <h1 className="mt-2 font-display text-2xl font-bold leading-tight md:text-3xl">
          Katalog majstora, izvođača radova i firmi
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-primary-foreground/85">
          Pretražite 220 usluga u četiri kategorije ili pronađite majstore, izvođače i firme prema nazivu, broju usluge ili području rada.
        </p>

        <div className="relative mt-6 max-w-2xl">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-secondary" />
          <input
            type="search"
            aria-label="Pretraži usluge i izvođače"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pretraži uslugu (npr. keramičar, 7, klima) ili izvođača…"
            className="w-full rounded-xl border border-border bg-card py-3.5 pr-4 pl-11 text-sm text-foreground shadow-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {q && (
          <div className="mt-4 max-w-2xl rounded-xl border border-border bg-card p-4 text-foreground shadow-md">
            <div className="text-xs font-semibold text-muted-foreground">
              Pronađeno: {matchedServices.length} usluga, {matchedProviders.length} izvođača
            </div>
            {matchedServices.length > 0 && (
              <div className="mt-3">
                <div className="text-[11px] font-bold tracking-wider uppercase text-muted-foreground">
                  Usluge
                </div>
                <div className="mt-1.5 grid gap-1.5">
                  {matchedServices.map((s) => (
                    <Link
                      key={s.service_no}
                      to="/usluge/$slug"
                      params={{ slug: s.slug }}
                      className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm hover:border-secondary hover:bg-accent"
                    >
                      <span className="font-medium text-primary">
                        {formatServiceNo(s.service_no)} {s.name}
                      </span>
                      <span className="text-xs text-secondary">Otvori →</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {matchedProviders.length > 0 && (
              <div className="mt-3">
                <div className="text-[11px] font-bold tracking-wider uppercase text-muted-foreground">
                  Izvođači
                </div>
                <div className="mt-1.5 grid gap-1.5">
                  {matchedProviders.map((p) => (
                    <Link
                      key={p.id}
                      to="/izvodjaci/$id"
                      params={{ id: p.id }}
                      className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm hover:border-secondary hover:bg-accent"
                    >
                      <span className="font-medium text-primary">{p.name}</span>
                      <span className="text-xs text-muted-foreground">{p.phone || "Profil →"}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {matchedServices.length === 0 && matchedProviders.length === 0 && (
              <p className="mt-2 text-sm text-muted-foreground">Nema rezultata za „{query}“.</p>
            )}
          </div>
        )}
      </section>

      <section className="mt-5 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-border bg-card px-2 py-4 sm:px-4">
          <small className="flex min-h-8 items-center text-[10px] font-bold tracking-wider uppercase text-muted-foreground">
            Ukupno usluga
          </small>
          <b className="mt-1 block text-center font-display text-3xl text-primary">{data.services.length}</b>
        </div>
        <div className="rounded-xl border border-border bg-card px-2 py-4 sm:px-4">
          <small className="flex min-h-8 items-center text-[10px] font-bold tracking-wider uppercase text-muted-foreground">
            Kategorija
          </small>
          <b className="mt-1 block text-center font-display text-3xl text-primary">{data.categories.length}</b>
        </div>
        <div className="rounded-xl border border-border bg-card px-2 py-4 sm:px-4">
          <small className="flex min-h-8 items-center text-[10px] font-bold tracking-wider uppercase text-muted-foreground">
            Aktivni
          </small>
          <b className="mt-1 block text-center font-display text-3xl text-primary">{data.providers.length}</b>
          <span className="mt-2 flex flex-col gap-1 text-[11px] leading-snug text-muted-foreground">
            {PROVIDER_TYPES.map((t) => (
              <span key={t.value} className="block">
                {countLabel(t.value, data.providers.filter((p) => normalizeProviderType(p.provider_type) === t.value).length)}
              </span>
            ))}
          </span>
        </div>
      </section>

      <section className="mt-7">
        <h2 className="font-display text-lg font-bold text-primary">Kategorije usluga</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {data.categories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id] ?? Home;
            const count = data.services.filter((s) => s.category_id === cat.id).length;
            const catServiceNos = new Set(
              data.services.filter((s) => s.category_id === cat.id).map((s) => s.service_no),
            );
            const catCounts = emptyCounts();
            for (const p of data.providers) {
              if (p.service_nos.some((n) => catServiceNos.has(n))) {
                catCounts[normalizeProviderType(p.provider_type)] += 1;
              }
            }
            return (
              <Link
                key={cat.id}
                to="/usluge"
                search={{ kategorija: cat.id }}
                className="flex flex-col rounded-xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-secondary"
              >
                <Icon className="h-5 w-5 text-secondary" />
                <strong className="mt-2.5 text-sm font-semibold text-primary">{cat.name}</strong>
                <small className="mt-auto pt-2 text-xs text-muted-foreground">{count} usluga</small>
                <span className="mt-1 flex flex-col text-xs leading-snug text-muted-foreground">
                  {PROVIDER_TYPES.map((t) => (
                    <span key={t.value}>{countLabel(t.value, catCounts[t.value])}</span>
                  ))}
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </PublicShell>
  );
}
