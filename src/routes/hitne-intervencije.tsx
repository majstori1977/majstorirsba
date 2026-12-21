import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Search } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { ProviderCard } from "@/components/ProviderCard";
import { getEmergencyCatalog } from "@/lib/catalog.functions";
import { searchEmergencyCatalog } from "@/lib/emergency";
import { formatServiceNo } from "@/lib/provider-types";

const emergencyQueryOptions = queryOptions({
  queryKey: ["emergency-catalog"],
  queryFn: () => getEmergencyCatalog(),
});

export const Route = createFileRoute("/hitne-intervencije")({
  head: () => ({
    meta: [
      { title: "Hitne intervencije 0–24 — Majstori.rs.ba" },
      {
        name: "description",
        content: "Majstori i izvođači dostupni za hitne intervencije 0–24 u Banjoj Luci i okolini.",
      },
      { property: "og:title", content: "Hitne intervencije 0–24 — Majstori.rs.ba" },
      {
        property: "og:description",
        content: "Majstori i izvođači dostupni za hitne intervencije 0–24 u Banjoj Luci i okolini.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(emergencyQueryOptions),
  component: EmergencyPage,
});

function EmergencyPage() {
  const { data } = useSuspenseQuery(emergencyQueryOptions);
  const [query, setQuery] = useState("");
  const [openNo, setOpenNo] = useState<number | null>(null);

  const groups = useMemo(() => searchEmergencyCatalog(data, query), [data, query]);

  return (
    <PublicShell title="HITNE INTERVENCIJE 0–24">
      <div className="flex flex-col gap-4">
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            aria-label="Pretraži hitne intervencije"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pretraži broj, naziv ili opis usluge, ime majstora ili firme…"
            className="w-full rounded-lg border border-border bg-card py-2.5 pr-3 pl-10 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {groups.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
            Nema evidentiranih izvođača za hitne intervencije po traženom kriterijumu.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {groups.map(({ service: s, providers }) => {
              const isOpen = openNo === s.service_no;
              return (
                <div key={s.service_no} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex items-start gap-2">
                    <span className="inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-md bg-accent px-1.5 text-xs font-bold text-primary">
                      {formatServiceNo(s.service_no)}
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-display text-sm font-bold text-primary">{s.name}</h2>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {s.description}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenNo(isOpen ? null : s.service_no)}
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"
                  >
                    Dostupni hitni izvođači ({providers.length})
                    {isOpen ? (
                      <ChevronDown className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      {providers.map((p) => (
                        <ProviderCard key={p.id} provider={p} />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
