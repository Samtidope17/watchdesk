"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Camera, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WatchDial } from "@/components/watch-dial";
import { deletePhoto, makeCover } from "@/app/(app)/actions";
import { uploadPhotos } from "@/lib/photos";
import type { Photo } from "@/server/data";
import { cn } from "@/lib/utils";

export function WatchPhotos({ photos, name, workspaceId, watchId, canEdit }: {
  photos: Photo[]; name: string; workspaceId: string; watchId: string; canEdit: boolean;
}) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [busy, startTransition] = useTransition();
  const current = photos[Math.min(index, photos.length - 1)];

  const add = (files: File[]) =>
    startTransition(async () => {
      toast.loading("Uploading photos…", { id: "upload" });
      const failed = await uploadPhotos(workspaceId, watchId, files, photos.length);
      toast.dismiss("upload");
      if (failed) toast.error(`${failed} ${failed === 1 ? "photo" : "photos"} didn't upload. Check your signal and try again.`);
      else toast.success(files.length === 1 ? "Photo added" : `${files.length} photos added`);
      router.refresh();
    });
  const run = (fn: () => Promise<{ error?: string } | undefined>, done: string) =>
    startTransition(async () => {
      const res = await fn();
      if (res?.error) toast.error(res.error);
      else toast.success(done);
      setIndex(0);
    });

  return (
    <div>
      {current ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={current.url} alt={name} className="aspect-square w-full rounded-xl border bg-muted object-cover" />
      ) : (
        <WatchDial hex="#d6d3d1" className="aspect-[3/2] rounded-xl border sm:aspect-square" />
      )}
      {photos.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
          {photos.map((p, i) => (
            <button key={p.id} type="button" onClick={() => setIndex(i)} aria-label={`Photo ${i + 1}`} className="shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.thumb} alt="" className={cn("size-16 rounded-md object-cover", p === current ? "ring-2 ring-gold" : "opacity-70")} />
            </button>
          ))}
        </div>
      )}
      {canEdit && (
        <div className="mt-2 flex flex-wrap gap-2">
          <Button asChild variant="outline" className="h-11" disabled={busy}>
            <label className="cursor-pointer">
              <Camera /> Add photos
              <input type="file" accept="image/*" multiple className="sr-only" disabled={busy}
                onChange={(e) => { const f = Array.from(e.target.files ?? []); e.target.value = ""; if (f.length) add(f.slice(0, 12)); }} />
            </label>
          </Button>
          {current && photos.indexOf(current) > 0 && (
            <Button variant="outline" className="h-11" disabled={busy} onClick={() => run(() => makeCover(watchId, current.id), "Cover photo changed")}>
              <Star /> Make cover
            </Button>
          )}
          {current && (
            <Button variant="outline" className="h-11" disabled={busy}
              onClick={() => { if (window.confirm("Remove this photo? This can't be undone.")) run(() => deletePhoto(current.id), "Photo removed"); }}>
              <Trash2 /> Remove
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
