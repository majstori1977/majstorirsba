import { createFileRoute } from "@tanstack/react-router";
import { CATALOG_SERVICES } from "@/data/catalog";

const BASE_URL = "https://www.majstori.rs.ba";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const urls = [
          `${BASE_URL}/`,
          `${BASE_URL}/usluge`,
          `${BASE_URL}/izvodjaci`,
          ...CATALOG_SERVICES.map((s) => `${BASE_URL}/usluge/${s.slug}`),
        ];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}
</urlset>`;
        return new Response(xml, {
          headers: { "Content-Type": "application/xml; charset=utf-8" },
        });
      },
    },
  },
});