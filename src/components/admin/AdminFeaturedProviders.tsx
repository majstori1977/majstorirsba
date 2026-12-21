import { useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { CATALOG_SERVICES } from "@/data/catalog";
import {
  FEATURED_POSITIONS,
  firstFreeFeaturedPosition,
  sortProvidersForService,
} from "@/lib/featured-providers";
import { setProviderFeaturedPosition, type AdminProvider } from "@/lib/admin.functions";
import {
  PROVIDER_TYPES,
  formatServiceNo,
  normalizeProviderType,
  type ProviderType,
} from "@/lib/provider-types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface PendingChange {
  providerId: string;
  providerName: string;
  position: number;
  occupantName: string;
}

export function AdminFeaturedProviders({
  providers,
  onChanged,
}: {
  providers: AdminProvider[];
  onChanged: () => Promise<void>;
}) {
  const [serviceNo, setServiceNo] = useState(CATALOG_SERVICES[0]?.service_no ?? 1);
  const [typeFilter, setTypeFilter] = useState<"all" | ProviderType>("all");
  const [positionFilter, setPositionFilter] = useState("all");
  const [saving, setSaving] = useState(false);
  const [pending, setPending] = useState<PendingChange | null>(null);
  const [alternativePosition, setAlternativePosition] = useState<number | null>(null);
  const updateFeaturedPosition = useServerFn(setProviderFeaturedPosition);

  const activeProviders = useMemo(() => providers.filter((p) => !p.deleted_at), [providers]);
  const assignedProviders = useMemo(
    () => activeProviders.filter((p) => p.service_nos.includes(serviceNo)),
    [activeProviders, serviceNo],
  );
  const occupied = useMemo(() => {
    const result = new Map<number, AdminProvider>();
    for (const provider of assignedProviders) {
      const position = provider.featured_positions[String(serviceNo)];
      if (position) result.set(position, provider);
    }
    return result;
  }, [assignedProviders, serviceNo]);

  const filteredProviders = useMemo(() => {
    const filtered = assignedProviders.filter((provider) => {
      if (typeFilter !== "all" && normalizeProviderType(provider.provider_type) !== typeFilter) {
        return false;
      }
      const position = provider.featured_positions[String(serviceNo)] ?? null;
      if (positionFilter === "featured") return position !== null;
      if (positionFilter === "unfeatured") return position === null;
      if (/^\d+$/.test(positionFilter)) return position === Number(positionFilter);
      return true;
    });
    return sortProvidersForService(
      filtered.map((provider) => ({
        ...provider,
        featured_position: provider.featured_positions[String(serviceNo)] ?? null,
      })),
    );
  }, [assignedProviders, positionFilter, serviceNo, typeFilter]);

  function openReplacement(provider: AdminProvider, position: number, occupant: AdminProvider) {
    const currentPosition = provider.featured_positions[String(serviceNo)];
    const usedByOthers = [...occupied.entries()]
      .filter(
        ([usedPosition, current]) => usedPosition !== currentPosition && current.id !== provider.id,
      )
      .map(([usedPosition]) => usedPosition);
    setAlternativePosition(firstFreeFeaturedPosition(usedByOthers));
    setPending({
      providerId: provider.id,
      providerName: provider.name,
      position,
      occupantName: occupant.name,
    });
  }

  async function updatePosition(provider: AdminProvider, position: number | null, replace = false) {
    setSaving(true);
    try {
      const result = await updateFeaturedPosition({
        data: { providerId: provider.id, serviceNo, position, replace },
      });
      if (result.status === "occupied") {
        const occupant = activeProviders.find((p) => p.id === result.occupantId);
        if (occupant && position !== null) {
          openReplacement(provider, position, occupant);
        } else {
          toast.error("Pozicija je upravo zauzeta. Podaci su osvježeni; pokušajte ponovo.");
          await onChanged();
        }
        return;
      }
      if (result.status !== "unchanged") {
        toast.success(
          position === null
            ? `${provider.name} više nije istaknut za ovu uslugu.`
            : `${provider.name} je postavljen na poziciju ${position}.`,
        );
        await onChanged();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Greška pri čuvanju pozicije.");
    } finally {
      setSaving(false);
    }
  }

  function handlePositionSelect(provider: AdminProvider, value: string) {
    const position = value === "" ? null : Number(value);
    const current = provider.featured_positions[String(serviceNo)] ?? null;
    if (position === current) return;
    if (position !== null) {
      const occupant = occupied.get(position);
      if (occupant && occupant.id !== provider.id) {
        openReplacement(provider, position, occupant);
        return;
      }
    }
    void updatePosition(provider, position);
  }

  async function resolvePending(replace: boolean) {
    if (!pending) return;
    const provider = activeProviders.find((p) => p.id === pending.providerId);
    if (!provider) {
      setPending(null);
      return;
    }
    const position = replace ? pending.position : alternativePosition;
    if (position === null) return;
    setPending(null);
    await updatePosition(provider, position, replace);
  }

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start gap-3">
        <span className="rounded-lg bg-secondary/15 p-2 text-secondary">
          <Star className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-display text-base font-bold text-primary">Istaknuti ponuđači</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Odaberite uslugu i ručno dodijelite pozicije 1–10. Istaknuti ponuđači prikazuju se prvi
            na stranici te usluge; uklanjanje isticanja ne mijenja njegovu pripadnost usluzi.
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <label className="text-xs font-semibold">
          Usluga
          <select
            aria-label="Usluga za isticanje"
            value={serviceNo}
            onChange={(event) => {
              setServiceNo(Number(event.target.value));
              setPositionFilter("all");
            }}
            className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-normal"
          >
            {CATALOG_SERVICES.map((service) => (
              <option key={service.service_no} value={service.service_no}>
                {formatServiceNo(service.service_no)} — {service.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold">
          Vrsta ponuđača
          <select
            aria-label="Filtriraj vrstu ponuđača"
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value as "all" | ProviderType)}
            className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-normal"
          >
            <option value="all">Sve vrste</option>
            {PROVIDER_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold">
          Pozicija
          <select
            aria-label="Filtriraj poziciju"
            value={positionFilter}
            onChange={(event) => setPositionFilter(event.target.value)}
            className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-normal"
          >
            <option value="all">Sve pozicije</option>
            <option value="featured">Samo istaknuti</option>
            <option value="unfeatured">Bez isticanja</option>
            {FEATURED_POSITIONS.map((position) => (
              <option key={position} value={position}>
                Pozicija {position}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-xs font-bold tracking-wide text-primary uppercase">
            Zauzetost pozicija ({occupied.size}/10)
          </h3>
          <span className="text-[11px] text-muted-foreground">
            {assignedProviders.length} ponuđača za uslugu
          </span>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {FEATURED_POSITIONS.map((position) => {
            const occupant = occupied.get(position);
            return (
              <button
                key={position}
                type="button"
                onClick={() => setPositionFilter(String(position))}
                className={`rounded-lg border px-2.5 py-2 text-left ${
                  occupant
                    ? "border-secondary/40 bg-secondary/10"
                    : "border-dashed border-border bg-background"
                }`}
              >
                <span className="block text-[11px] font-bold text-primary">
                  POZICIJA {position}
                </span>
                <span
                  className="mt-0.5 block truncate text-[11px] text-muted-foreground"
                  title={occupant?.name}
                >
                  {occupant?.name ?? "Slobodna"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <p className="text-xs text-muted-foreground">
          Prikazano {filteredProviders.length} od {assignedProviders.length} ponuđača.
        </p>
        {filteredProviders.length === 0 ? (
          <div className="mt-3 rounded-lg border border-dashed border-border p-5 text-sm text-muted-foreground">
            Nema ponuđača koji odgovaraju odabranim filterima.
          </div>
        ) : (
          <div className="mt-3 divide-y divide-border">
            {filteredProviders.map((provider) => {
              const current = provider.featured_positions[String(serviceNo)] ?? null;
              return (
                <div
                  key={provider.id}
                  className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <strong className="block truncate text-sm text-primary">{provider.name}</strong>
                    <span className="text-xs text-muted-foreground">
                      {
                        PROVIDER_TYPES.find(
                          (type) => type.value === normalizeProviderType(provider.provider_type),
                        )?.label
                      }
                      {provider.phone ? ` • ${provider.phone}` : ""}
                    </span>
                  </div>
                  <select
                    aria-label={`Pozicija za ${provider.name}`}
                    value={current ?? ""}
                    disabled={saving}
                    onChange={(event) => handlePositionSelect(provider, event.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm sm:max-w-xs"
                  >
                    <option value="">Nije istaknut</option>
                    {FEATURED_POSITIONS.map((position) => {
                      const occupant = occupied.get(position);
                      return (
                        <option key={position} value={position}>
                          Pozicija {position}
                          {occupant && occupant.id !== provider.id
                            ? ` — zauzeta: ${occupant.name}`
                            : ""}
                        </option>
                      );
                    })}
                  </select>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <AlertDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open && !saving) setPending(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Pozicija {pending?.position} je zauzeta</AlertDialogTitle>
            <AlertDialogDescription>
              Poziciju trenutno zauzima <strong>{pending?.occupantName}</strong>. Možete odustati,
              odabrati slobodnu poziciju za <strong>{pending?.providerName}</strong> ili zamijeniti
              postojećeg ponuđača. Zamjena uklanja samo isticanje postojećeg ponuđača, ne i uslugu.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <label className="text-xs font-semibold">
            Druga slobodna pozicija
            <select
              aria-label="Druga slobodna pozicija"
              value={alternativePosition ?? ""}
              onChange={(event) => setAlternativePosition(Number(event.target.value))}
              className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-normal"
            >
              {alternativePosition === null && <option value="">Nema slobodnih pozicija</option>}
              {FEATURED_POSITIONS.filter((position) => {
                const occupant = occupied.get(position);
                return !occupant || occupant.id === pending?.providerId;
              }).map((position) => (
                <option key={position} value={position}>
                  Pozicija {position}
                </option>
              ))}
            </select>
          </label>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>Otkaži</AlertDialogCancel>
            <AlertDialogAction
              disabled={saving || alternativePosition === null}
              onClick={(event) => {
                event.preventDefault();
                void resolvePending(false);
              }}
              className="border border-border bg-background text-foreground hover:bg-accent"
            >
              Odaberi drugu
            </AlertDialogAction>
            <AlertDialogAction
              disabled={saving}
              onClick={(event) => {
                event.preventDefault();
                void resolvePending(true);
              }}
            >
              {saving ? "Čuvanje…" : "Zamijeni"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
