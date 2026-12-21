import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { ProviderCard } from "@/components/ProviderCard";
import { getPublicCatalog } from "@/lib/catalog.functions";
import { searchProviders } from "@/lib/provider-search";

const catalogQueryOptions = queryOptions({
  queryKey: ["public-catalog"],
  queryFn: () => getPublicCatalog(),
});

export const Route = createFileRoute("/izvodjaci/")({
  head: () => ({
    meta: [
      { title: "Aktivni izvođači i majstori — Majstori.rs.ba" },
      {
        name: "description",
        content: "Pregled aktivnih majstora i izvođača radova u Banjoj Luci i okolini.",
      },
      { property: "og:title", content: "Aktivni izvođači — Majstori.rs.ba" },
      {
        property: "og:description",
        content: "Pregled aktivnih majstora i izvođača radova u Banjoj Luci i okolini.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  component: ProvidersDirectoryPage,
});

function ProvidersDirectoryPage() {
  const { data } = useSuspenseQuery(catalogQueryOptions);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return data.providers;
    return searchProviders(data.providers, data.services, q);
  }, [data.providers, data.services, query]);

  return (
    <PublicShell title="Izvođači">
      <div className="relative max-w-xl">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          aria-label="Pretraži izvođače"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Pretraži ime, telefon, područje, opis ili uslugu…"
          className="w-full rounded-lg border border-border bg-card py-2.5 pr-3 pl-10 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="mt-5 rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
          {query.trim().length >= 2
            ? `Nema rezultata za „${query}“.`
            : "Trenutno nema aktivnih izvođača za prikaz."}
        </div>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {filtered.map((p) => (
            <ProviderCard key={p.id} provider={p} />
          ))}
        </div>
      )}
    </PublicShell>
  );
}