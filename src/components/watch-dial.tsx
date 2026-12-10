import { cn } from "@/lib/utils";

/** Stand-in for watch photos in the prototype: a simple dial in the watch's dial colour. */
export function WatchDial({ hex, className }: { hex: string; className?: string }) {
  const light = parseInt(hex.slice(1, 3), 16) > 150;
  const mark = light ? "#1c1917" : "#e7e5e4";
  return (
    <div className={cn("flex aspect-square items-center justify-center bg-muted", className)} aria-hidden>
      <svg viewBox="0 0 100 100" className="h-3/5 w-3/5">
        <circle cx="50" cy="50" r="46" fill="#d6d3d1" />
        <circle cx="50" cy="50" r="41" fill={hex} />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x="49" y="12" width="2" height={i % 3 ? 5 : 8} fill={i === 0 ? "#c9ae7c" : mark} transform={`rotate(${i * 30} 50 50)`} />
        ))}
        <line x1="50" y1="50" x2="50" y2="26" stroke={mark} strokeWidth="2.5" strokeLinecap="round" transform="rotate(-50 50 50)" />
        <line x1="50" y1="50" x2="50" y2="18" stroke={mark} strokeWidth="1.8" strokeLinecap="round" transform="rotate(60 50 50)" />
        <circle cx="50" cy="50" r="2.5" fill="#c9ae7c" />
      </svg>
    </div>
  );
}
