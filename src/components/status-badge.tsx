import type { Ownership, Status } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

const tone: Record<Status, string> = {
  available: "text-status-available",
  reserved: "text-status-reserved",
  sold: "text-status-sold",
  incoming: "text-status-incoming",
  archived: "text-status-archived",
};

export function StatusBadge({ status, ownership }: { status: Status; ownership?: Ownership }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium">
      <span className={cn("inline-flex items-center gap-1.5 capitalize", tone[status])}>
        <span className="size-1.5 rounded-full bg-current" aria-hidden />
        <span className="text-foreground">{status}</span>
      </span>
      {ownership === "consigned" && (
        <span className="rounded-sm border border-gold/50 px-1.5 py-px text-[11px] text-muted-foreground">Consigned</span>
      )}
    </span>
  );
}
