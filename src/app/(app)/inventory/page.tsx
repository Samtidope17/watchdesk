import { InventoryView } from "@/components/inventory-view";
import { watches } from "@/lib/sample-data";

export default function InventoryPage() {
  return <InventoryView initial={watches} />;
}
