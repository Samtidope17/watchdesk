import { createClient } from "@/lib/supabase/client";

/** Shrink a phone photo to a JPEG no wider/taller than `max` px, so uploads stay fast on mobile data. */
async function shrink(file: File, max: number, quality: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not read photo"))), "image/jpeg", quality),
  );
}

/**
 * Upload photos straight to Storage (private bucket, path workspace/watch/file) plus a small thumbnail,
 * then save a watch_photos row. RLS checks the workspace on both. Returns how many failed.
 */
export async function uploadPhotos(workspaceId: string, watchId: string, files: File[], startPosition = 0) {
  const supabase = createClient();
  let failed = 0;
  for (const [i, file] of files.entries()) {
    try {
      const base = `${workspaceId}/${watchId}/${crypto.randomUUID()}`;
      const [full, thumb] = await Promise.all([shrink(file, 1600, 0.82), shrink(file, 400, 0.75)]);
      const bucket = supabase.storage.from("watch-photos");
      const up = await Promise.all([
        bucket.upload(`${base}.jpg`, full, { contentType: "image/jpeg" }),
        bucket.upload(`${base}-thumb.jpg`, thumb, { contentType: "image/jpeg" }),
      ]);
      if (up.some((r) => r.error)) throw up.find((r) => r.error)!.error;
      const { error } = await supabase.from("watch_photos")
        .insert({ workspace_id: workspaceId, watch_id: watchId, path: `${base}.jpg`, position: startPosition + i });
      if (error) throw error;
    } catch {
      failed++;
    }
  }
  return failed;
}
