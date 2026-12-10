import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ShopNameForm } from "@/components/shop-name-form";
import { Wordmark } from "@/components/wordmark";
import { getSession } from "@/server/session";

async function Setup() {
  const { member } = await getSession();
  if (member) redirect("/dashboard");
  return <ShopNameForm />;
}

export default function OnboardingPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center px-4 pt-12 pb-10 sm:justify-center sm:pt-0">
      <Wordmark className="text-4xl" />
      <div className="mt-8 w-full max-w-sm rounded-xl border bg-card p-5 sm:p-6">
        <h1 className="text-xl font-semibold">Name your shop</h1>
        <p className="mt-1 mb-4 text-sm text-muted-foreground">This is what you’ll see at the top of WatchDesk. You can change it later.</p>
        <Suspense>
          <Setup />
        </Suspense>
      </div>
    </main>
  );
}
