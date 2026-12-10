import { LogOut } from "lucide-react";
import { signOut } from "@/app/(auth)/actions";
import { ShopNameForm } from "@/components/shop-name-form";
import { Button } from "@/components/ui/button";
import { requireWorkspace } from "@/server/session";

export default async function SettingsPage() {
  const { workspace, user, isAdmin } = await requireWorkspace();
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="font-display text-3xl tracking-tight lg:text-4xl">Settings</h1>
      <section className="rounded-xl border bg-card p-4 lg:p-5">
        <h2 className="mb-4 font-medium">Your shop</h2>
        {isAdmin ? <ShopNameForm name={workspace.name} /> : <p>{workspace.name}</p>}
        <p className="mt-4 text-sm text-muted-foreground">Currency: Philippine peso · Time zone: Manila · Plan: free beta</p>
      </section>
      <section className="flex items-center justify-between gap-4 rounded-xl border bg-card p-4 lg:p-5">
        <div className="min-w-0">
          <h2 className="font-medium">Your account</h2>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
        </div>
        <form action={signOut}>
          <Button type="submit" variant="outline" className="h-11"><LogOut /> Log out</Button>
        </form>
      </section>
    </div>
  );
}
