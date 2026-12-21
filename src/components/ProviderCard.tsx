import { Link } from "@tanstack/react-router";
import { Phone, Mail, Globe, MapPin } from "lucide-react";
import type { PublicProvider } from "@/lib/catalog.functions";
import { trackProviderEvent } from "@/lib/catalog.functions";

export function handleCallClick(trackingToken?: string) {
  if (!trackingToken) return;
  void trackProviderEvent({
    data: { token: trackingToken, eventType: "call_click" },
  });
}

export function ProviderCard({ provider }: { provider: PublicProvider }) {
  const initials = provider.name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0] ?? "")
    .join("")
    .toUpperCase();

  const cleanPhone = provider.phone?.replace(/\s+/g, "") ?? "";
  const viberPhone = provider.viber?.replace(/[^\d+]/g, "") ?? "";
  const waPhone = provider.whatsapp?.replace(/[^\d]/g, "") ?? "";

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-xs transition-colors hover:border-secondary/60">
      <div className="flex items-start gap-3.5">
        {provider.photo_url ? (
          <img
            src={provider.photo_url}
            alt={provider.name}
            loading="lazy"
            className="h-14 w-14 shrink-0 rounded-xl object-cover"
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-accent font-display text-lg font-bold text-primary">
            {initials || "M"}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <Link
            to="/izvodjaci/$id"
            params={{ id: provider.id }}
            className="block truncate font-display text-base font-semibold text-primary hover:text-secondary"
          >
            {provider.name}
          </Link>
          {(provider.service_area || provider.address) && (
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{provider.service_area || provider.address}</span>
            </p>
          )}
          {provider.notes && (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{provider.notes}</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
        {cleanPhone && (
          <a
            href={`tel:${cleanPhone}`}
            onClick={() => handleCallClick(provider.trackingToken)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground transition-opacity hover:opacity-90"
          >
            <Phone className="h-3.5 w-3.5" />
            POZOVI
          </a>
        )}
        {viberPhone && (
          <a
            href={`viber://chat?number=${encodeURIComponent(viberPhone)}`}
            className="inline-flex items-center rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
          >
            Viber
          </a>
        )}
        {waPhone && (
          <a
            href={`https://wa.me/${waPhone}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
          >
            WhatsApp
          </a>
        )}
        {provider.email && (
          <a
            href={`mailto:${provider.email}`}
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
          >
            <Mail className="h-3.5 w-3.5" />
            E-mail
          </a>
        )}
        {provider.website && (
          <a
            href={provider.website.startsWith("http") ? provider.website : `https://${provider.website}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
          >
            <Globe className="h-3.5 w-3.5" />
            Web
          </a>
        )}
        <Link
          to="/izvodjaci/$id"
          params={{ id: provider.id }}
          className="ml-auto text-xs font-semibold text-secondary hover:underline"
        >
          Profil →
        </Link>
      </div>
    </article>
  );
}