import { WatchDial } from "@/components/watch-dial";
import { cn } from "@/lib/utils";

/** The watch's cover photo, or a plain dial drawing until a photo is added. */
export function WatchThumb({ src, alt, className }: { src: string | null | undefined; alt: string; className?: string }) {
  if (!src) return <WatchDial hex="#d6d3d1" className={className} />;
  // Plain <img>: photos are private signed URLs already resized on upload, so Next's optimizer adds nothing.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" decoding="async" className={cn("aspect-square bg-muted object-cover", className)} />;
}
