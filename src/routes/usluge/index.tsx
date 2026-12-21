import { PROVIDER_TYPES, countLabel, emptyCounts, formatServiceNo, normalizeProviderType, type TypeCounts } from "@/lib/provider-types";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { getPublicCatalog } from "@/lib/catalog.functions";

const catalogQueryOptions = queryOptions({
  queryKey: ["public-catalog"],
  queryFn: () => getPublicCatalog(),
});

export const Route = createFileRoute("/usluge/")({
  validateSearch: (search: Record<string, unknown>): { kategorija?: number } => {
    const raw = Number(search["kategorija"]);
    return Number.isInteger(raw) && raw >= 1 && raw <= 4 ? { kategorija: raw } : {};
  },
  head: () => ({
    meta: [
      { title: "Katalog usluga (220 usluga) — Majstori.rs.ba" },
      {
        name: "description",
        content:
          "Kompletan katalog od 220 majstorskih usluga u 4 kategorije za Banju Luku i okolinu.",
      },
      { property: "og:title", content: "Katalog usluga — Majstori.rs.ba" },
      {
        property: "og:description",
        content: "220 majstorskih usluga u 4 kategorije za Banju Luku i okolinu.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  component: ServicesCatalogPage,
});

function ServicesCatalogPage() {
  const { data } = useSuspenseQuery(catalogQueryOptions);
  const { kategorija } = Route.useSearch();
  const [selectedCat, setSelectedCat] = useState<number | null>(kategorija ?? null);
  const [query, setQuery] = useState("");

  const providerCountByService = useMemo(() => {
    const counts = new Map<number, TypeCounts>();
    for (const p of data.providers) {
      const t = normalizeProviderType(p.provider_type);
      for (const sno of p.service_nos) {
        const c = counts.get(sno) ?? emptyCounts();
        c[t] += 1;
        counts.set(sno, c);
      }
    }
    return counts;
  }, [data.providers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.services.filter((s) => {
      if (selectedCat !== null && s.category_id !== selectedCat) return false;
      if (!q) return true;
      return (
        String(s.service_no) === q ||
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      );
    });
  }, [data.services, selectedCat, query]);

  return (
    <PublicShell title="Katalog usluga">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCat(null)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              selectedCat === null
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:bg-accent"
            }`}
          >
            Sve kategorije ({data.services.length})
          </button>
          {data.categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCat(c.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedCat === c.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-accent"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtriraj po broju, nazivu ili opisu usluge…"
            className="w-full rounded-lg border border-border bg-card py-2.5 pr-3 pl-10 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="text-xs text-muted-foreground">Prikazano usluga: {filtered.length}</div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => {
            const cnt = providerCountByService.get(s.service_no) ?? emptyCounts();
            return (
              <Link
                key={s.service_no}
                to="/usluge/$slug"
                params={{ slug: s.slug }}
                className="flex flex-col rounded-xl border border-border bg-card p-4 transition-colors hover:border-secondary"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-md bg-accent px-1.5 text-xs font-bold text-primary">
                    {formatServiceNo(s.service_no)}
                  </span>
                  <span className="flex flex-col items-end text-xs leading-snug text-muted-foreground">
                    {PROVIDER_TYPES.map((t) => (
                      <span key={t.value}>{countLabel(t.value, cnt[t.value])}</span>
                    ))}
                  </span>
                </div>
                <h2 className="mt-2.5 font-display text-sm font-bold text-primary">{s.name}</h2>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{s.description}</p>
              </Link>
            );
          })}
        </div>
      </div>
    </PublicShell>
  );
}