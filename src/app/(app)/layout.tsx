import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { requireWorkspace } from "@/server/session";

// Every page here is per-dealer data read at request time, so nothing can be prerendered.
export const instant = false;

async function ShopName() {
  const { workspace } = await requireWorkspace();
  return workspace.name;
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <AppShell shop={<Suspense fallback="…"><ShopName /></Suspense>}>
      {children}
    </AppShell>
  );
}
