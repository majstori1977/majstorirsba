import { supabase } from "@/integrations/supabase/client";

export const MAX_GALLERY_PHOTOS = 50;

/** Uploads one image to storage and returns the public URL served by /api/public/photos. */
export async function uploadProviderPhoto(file: File): Promise<string> {
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const safeExt = ["jpg", "jpeg", "png", "webp", "gif"].includes(ext) ? ext : "jpg";
  const path = `providers/${crypto.randomUUID()}.${safeExt}`;
  const { error } = await supabase.storage
    .from("provider-photos")
    .upload(path, file, { contentType: file.type || "image/jpeg", upsert: false });
  if (error) throw new Error(error.message);
  return `/api/public/photos/${path}`;
}
