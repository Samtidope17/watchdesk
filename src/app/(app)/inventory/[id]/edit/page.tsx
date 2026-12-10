import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { WatchForm } from "@/components/watch-form";
import { watchName } from "@/lib/watch";
import { getWatch } from "@/server/data";

export default async function EditWatchPage({ params }: PageProps<"/inventory/[id]/edit">) {
  const { id } = await params;
  const data = await getWatch(id);
  if (!data || !data.canEdit) notFound();
  return (
    <div className="mx-auto max-w-2xl">
      <Link href={`/inventory/${id}`} className="-ml-1 inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> {watchName(data.watch)}
      </Link>
      <h1 className="mt-2 mb-6 font-display text-3xl tracking-tight">Edit watch</h1>
      <WatchForm workspaceId={data.workspace.id} watch={data.watch} serial={data.serial} isAdmin={data.isAdmin} photoCount={data.photos.length} />
    </div>
  );
}
