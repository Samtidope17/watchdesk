import { InventoryView } from "@/components/inventory-view";
import { listWatches } from "@/server/data";
import { requireWorkspace } from "@/server/session";

export default async function InventoryPage() {
  const [{ canEdit }, items] = await Promise.all([requireWorkspace(), listWatches()]);
  return <InventoryView items={items} canEdit={canEdit} />;
}
