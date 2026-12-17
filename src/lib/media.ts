import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export const MEDIA_BUCKET = "media";

export type MediaAsset = {
  id: string;
  name: string;
  path: string;
  url: string;
  mime_type: string | null;
  size: number | null;
  alt_en: string | null;
  alt_fr: string | null;
  alt_ar: string | null;
  created_at: string;
};

/** All images stored in the Supabase media library, newest first. */
export function useMediaAssets() {
  return useQuery({
    queryKey: ["media_assets"],
    queryFn: async (): Promise<MediaAsset[]> => {
      const { data, error } = await supabase
        .from("media_assets")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as MediaAsset[];
    },
  });
}

function safeName(name: string) {
  const cleaned = name
    .normalize("NFKD")
    .replace(/[^\w.\-]+/g, "-")
    .replace(/-+/g, "-")
    .toLowerCase();
  return cleaned || "image";
}


const MAX_DIMENSION = 2400;
const COMPRESS_ABOVE = 1.2 * 1024 * 1024; // bytes

/**
 * Phone photos are often 5–12 MB. Re-encode big raster images (max 2400px, WebP/JPEG) before
 * uploading: faster uploads, faster site, and never above the bucket's 10 MB limit.
 * SVG / GIF / ICO and small files are uploaded untouched.
 */
async function optimizeImage(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size <= COMPRESS_ABOVE) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close?.();
    const toBlob = (type: string, q: number) =>
      new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, q));
    const blob = (await toBlob("image/webp", 0.86)) ?? (await toBlob("image/jpeg", 0.86));
    if (!blob || blob.size >= file.size) return file;
    const ext = blob.type === "image/webp" ? "webp" : "jpg";
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + "." + ext, { type: blob.type });
  } catch {
    return file;
  }
}

/** Upload a file to Supabase Storage and register it in `media_assets`. */
export function useUploadMedia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (original: File): Promise<MediaAsset> => {
      const file = await optimizeImage(original);
      const path = `${new Date().getFullYear()}/${Date.now()}-${safeName(file.name)}`;
      const { error: uploadError } = await supabase.storage
        .from(MEDIA_BUCKET)
        .upload(path, file, { cacheControl: "31536000", upsert: false });
      if (uploadError) throw uploadError;

      const { data: pub } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
      const row = {
        name: file.name,
        path,
        url: pub.publicUrl,
        mime_type: file.type || null,
        size: file.size,
      };
      const { data, error } = await supabase
        .from("media_assets")
        .insert(row as never)
        .select("*")
        .single();
      if (error) throw error;
      return data as MediaAsset;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["media_assets"] });
    },
  });
}

/** Remove a file from storage and from the media library table. */
export function useDeleteMedia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (asset: MediaAsset) => {
      const { error: storageError } = await supabase.storage
        .from(MEDIA_BUCKET)
        .remove([asset.path]);
      if (storageError) throw storageError;
      const { error } = await supabase.from("media_assets").delete().eq("id", asset.id);
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["media_assets"] });
    },
  });
}
