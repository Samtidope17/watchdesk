import Link from "next/link";
import { cn } from "@/lib/utils";

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link href="/dashboard" className={cn("font-display text-2xl leading-none tracking-tight", className)}>
      Watch<span className="text-gold">desk</span>
    </Link>
  );
}
