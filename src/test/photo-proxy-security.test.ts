import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  rows: [] as Array<{ photo_url: string | null; gallery_urls: string[] }>,
  download: vi.fn(),
  handler: null as null | ((args: { params: { _splat?: string } }) => Promise<Response>),
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (config: { server: { handlers: { GET: NonNullable<typeof state.handler> } } }) => {
    state.handler = config.server.handlers.GET;
    return {};
  },
}));

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: (table: string) => {
      if (table !== "providers") throw new Error("Unexpected table");
      const chain = {
        select: () => chain,
        is: () => chain,
        or: async () => ({ data: state.rows, error: null }),
      };
      return chain;
    },
    storage: {
      from: (bucket: string) => {
        if (bucket !== "provider-photos") throw new Error("Unexpected bucket");
        return { download: state.download };
      },
    },
  },
}));

import "@/routes/api/public/photos/$";

describe("Public provider photo proxy", () => {
  beforeEach(() => {
    state.rows = [];
    state.download.mockReset().mockResolvedValue({ data: new Blob(["image"], { type: "image/jpeg" }), error: null });
  });

  it("serves a photo published as an active provider's primary image", async () => {
    state.rows = [{ photo_url: "/api/public/photos/providers/public.jpg", gallery_urls: [] }];
    const response = await state.handler?.({ params: { _splat: "providers/public.jpg" } });
    expect(response?.status).toBe(200);
    expect(response?.headers.get("Cache-Control")).toBe("no-store");
    expect(state.download).toHaveBeenCalledWith("providers/public.jpg");
  });

  it("serves a photo published in an active provider's gallery", async () => {
    state.rows = [{ photo_url: null, gallery_urls: ["/api/public/photos/providers/gallery.webp"] }];
    const response = await state.handler?.({ params: { _splat: "providers/gallery.webp" } });
    expect(response?.status).toBe(200);
    expect(state.download).toHaveBeenCalledWith("providers/gallery.webp");
  });

  it("does not download an unlinked or arbitrary private object", async () => {
    state.rows = [{ photo_url: "/api/public/photos/providers/public.jpg", gallery_urls: [] }];
    const response = await state.handler?.({ params: { _splat: "providers/private.jpg" } });
    expect(response?.status).toBe(404);
    expect(state.download).not.toHaveBeenCalled();
  });

  it("rejects an invalid path before reading storage", async () => {
    const response = await state.handler?.({ params: { _splat: "../private.jpg" } });
    expect(response?.status).toBe(404);
    expect(state.download).not.toHaveBeenCalled();
  });
});
