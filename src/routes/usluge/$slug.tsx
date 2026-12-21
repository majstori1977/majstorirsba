import { formatServiceNo } from "@/lib/provider-types";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { ProviderCard } from "@/components/ProviderCard";
import { getServiceBySlug } from "@/lib/catalog.functions";

export const Route = createFileRoute("/usluge/$slug")({
  loader: async ({ params }) => {
    const res = await getServiceBySlug({ data: { slug: params.slug } });
    if (!res) throw notFound();
    return res;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { service, category } = loaderData;
    const canonical = `https://www.majstori.rs.ba/usluge/${service.slug}`;
    const title = `${service.name} Banja Luka — Majstori.rs.ba`;
    const description = `${service.description} Pronađite aktivne majstore za ${service.name.toLowerCase()} u Banjoj Luci i okolini.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: canonical },
        { name: "twitter:card", content: "summary_large_image" },
        ...(category ? [{ name: "keywords", content: `${service.name}, ${category.name}, Banja Luka, majstori` }] : []),
      ],
      links: [{ rel: "canonical", href: canonical }],
    };
  },
  component: ServiceDetailPage,
});

function ServiceDetailPage() {
  const { service, category, providers } = Route.useLoaderData();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.description,
    serviceType: category?.name ?? "Majstorske usluge",
    areaServed: {
      "@type": "City",
      name: "Banja Luka",
    },
    url: `https://www.majstori.rs.ba/usluge/${service.slug}`,
  };

  return (
    <PublicShell title={service.name}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link
        to="/usluge"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Nazad na katalog usluga
      </Link>

      <section className="mt-4 rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-md bg-accent px-2 py-0.5 font-bold text-primary">
            Usluga {formatServiceNo(service.service_no)}
          </span>
          {category && <span>{category.name}</span>}
        </div>
        <h1 className="mt-3 font-display text-2xl font-bold text-primary">{service.name}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-foreground/85">
          {service.description}
        </p>
      </section>

      <section className="mt-6">
        <h2 className="font-display text-base font-bold text-primary">
          Aktivni izvođači za ovu uslugu ({providers.length})
        </h2>

        {providers.length === 0 ? (
          <div className="mt-3 rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
            Trenutno nema aktivnih izvođača prijavljenih za ovu uslugu.
          </div>
        ) : (
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {providers.map((p) => (
              <ProviderCard key={p.id} provider={p} />
            ))}
          </div>
        )}
      </section>
    </PublicShell>
  );
}