import { formatServiceNo } from "@/lib/provider-types";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowLeft, Phone, Mail, Globe, MapPin } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { handleCallClick } from "@/components/ProviderCard";
import { getProviderById, trackProviderEvent } from "@/lib/catalog.functions";

export const Route = createFileRoute("/izvodjaci/$id")({
  loader: async ({ params }) => {
    const res = await getProviderById({ data: { id: params.id } });
    if (!res) throw notFound();
    return res;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { provider } = loaderData;
    const title = `${provider.name} — Majstori.rs.ba`;
    const description =
      provider.notes ||
      `${provider.name} — kontakt podaci i lista usluga na platformi Majstori.rs.ba.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "profile" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(provider.photo_url?.startsWith("https://")
          ? [
              { property: "og:image", content: provider.photo_url },
              { name: "twitter:image", content: provider.photo_url },
            ]
          : []),
      ],
    };
  },
  component: ProviderProfilePage,
});

function ProviderProfilePage() {
  const { provider, services } = Route.useLoaderData();

  useEffect(() => {
    if (!provider.trackingToken) return;
    void trackProviderEvent({
      data: { token: provider.trackingToken, eventType: "profile_view" },
    });
  }, [provider.trackingToken]);

  const cleanPhone = provider.phone?.replace(/\s+/g, "") ?? "";
  const viberPhone = provider.viber?.replace(/[^\d+]/g, "") ?? "";
  const waPhone = provider.whatsapp?.replace(/[^\d]/g, "") ?? "";

  return (
    <PublicShell title={provider.name}>
      <Link
        to="/izvodjaci"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Nazad na listu izvođača
      </Link>

      <section className="mt-4 rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          {provider.photo_url ? (
            <img
              src={provider.photo_url}
              alt={provider.name}
              className="h-20 w-20 shrink-0 rounded-2xl object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-accent font-display text-2xl font-bold text-primary">
              {provider.name.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl font-bold text-primary">{provider.name}</h1>
            {(provider.service_area || provider.address) && (
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 shrink-0" />
                <span>{[provider.address, provider.service_area].filter(Boolean).join(" • ")}</span>
              </p>
            )}
            {provider.notes && (
              <p className="mt-3 text-sm leading-relaxed text-foreground/85">{provider.notes}</p>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              {cleanPhone && (
                <a
                  href={`tel:${cleanPhone}`}
                  onClick={() => handleCallClick(provider.trackingToken)}
                  className="inline-flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground transition-opacity hover:opacity-90"
                >
                  <Phone className="h-4 w-4" />
                  POZOVI ({provider.phone})
                </a>
              )}
              {viberPhone && (
                <a
                  href={`viber://chat?number=${encodeURIComponent(viberPhone)}`}
                  className="inline-flex items-center rounded-lg border border-border bg-background px-3.5 py-2 text-sm font-medium hover:bg-accent"
                >
                  Viber
                </a>
              )}
              {waPhone && (
                <a
                  href={`https://wa.me/${waPhone}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center rounded-lg border border-border bg-background px-3.5 py-2 text-sm font-medium hover:bg-accent"
                >
                  WhatsApp
                </a>
              )}
              {provider.email && (
                <a
                  href={`mailto:${provider.email}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 py-2 text-sm font-medium hover:bg-accent"
                >
                  <Mail className="h-4 w-4" />
                  {provider.email}
                </a>
              )}
              {provider.website && (
                <a
                  href={provider.website.startsWith("http") ? provider.website : `https://${provider.website}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 py-2 text-sm font-medium hover:bg-accent"
                >
                  <Globe className="h-4 w-4" />
                  Web stranica
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {provider.gallery_urls.length > 0 && (
        <section className="mt-4 rounded-2xl border border-border bg-card p-6">
          <h2 className="font-display text-base font-bold text-primary">Galerija radova</h2>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {provider.gallery_urls.map((url, i) => (
              <a key={url} href={url} target="_blank" rel="noreferrer">
                <img
                  src={url}
                  alt={`${provider.name} — slika ${i + 1}`}
                  loading="lazy"
                  width={400}
                  height={400}
                  className="aspect-square w-full rounded-lg object-cover"
                />
              </a>
            ))}
          </div>
        </section>
      )}

      <section className="mt-6">
        <h2 className="font-display text-base font-bold text-primary">
          Usluge koje obavlja ({services.length})
        </h2>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <Link
              key={s.service_no}
              to="/usluge/$slug"
              params={{ slug: s.slug }}
              className="flex items-center gap-3 rounded-xl border border-border bg-card p-3.5 transition-colors hover:border-secondary"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-xs font-bold text-primary">
                {formatServiceNo(s.service_no)}
              </span>
              <span className="text-sm font-medium text-primary">{s.name}</span>
            </Link>
          ))}
        </div>
      </section>
    </PublicShell>
  );
}