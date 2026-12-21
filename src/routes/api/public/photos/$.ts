import { createFileRoute } from "@tanstack/react-router";

// Serves only images currently published on an active, non-expired provider.
export const Route = createFileRoute("/api/public/photos/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        if (!/^[a-zA-Z0-9_\-/]+\.(jpg|jpeg|png|webp|gif)$/i.test(path) || path.includes("..")) {
          return new Response("Not found", { status: 404 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const publicUrl = `/api/public/photos/${path}`;
        const { data: providers, error: providerError } = await supabaseAdmin
          .from("providers")
          .select("photo_url,gallery_urls")
          .is("deleted_at", null)
          .or(`membership_expires_at.is.null,membership_expires_at.gt.${new Date().toISOString()}`);
        if (providerError) return new Response("Not found", { status: 404 });

        const published = (providers ?? []).some((provider) =>
          provider.photo_url === publicUrl || provider.gallery_urls.includes(publicUrl)
        );
        if (!published) return new Response("Not found", { status: 404 });

        const { data, error } = await supabaseAdmin.storage.from("provider-photos").download(path);
        if (error || !data) return new Response("Not found", { status: 404 });
        return new Response(data, {
          headers: {
            "Content-Type": data.type || "image/jpeg",
            "Cache-Control": "no-store",
          },
        });
      },
    },
  },
});
