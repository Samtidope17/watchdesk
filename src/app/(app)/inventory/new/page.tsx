import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { WatchForm } from "@/components/watch-form";
import { requireWorkspace } from "@/server/session";

export default async function NewWatchPage() {
  const { workspace, isAdmin } = await requireWorkspace();
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/inventory" className="-ml-1 inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Inventory
      </Link>
      <h1 className="mt-2 mb-6 font-display text-3xl tracking-tight">Add watch</h1>
      <WatchForm workspaceId={workspace.id} isAdmin={isAdmin} />
    </div>
  );
}
