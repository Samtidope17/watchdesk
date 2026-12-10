import Link from "next/link";
import { notFound } from "next/navigation";
import { nav } from "@/components/nav";
import { Button } from "@/components/ui/button";

const modules = nav.filter((n) => n.milestone);

export function generateStaticParams() {
  return modules.map((m) => ({ module: m.href.slice(1) }));
}

// Designed empty state for modules built in later milestones.
export default async function ModulePage({ params }: PageProps<"/[module]">) {
  const { module } = await params;
  const item = modules.find((m) => m.href === `/${module}`);
  if (!item) notFound();
  const Icon = item.icon;
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-display text-3xl tracking-tight">{item.label}</h1>
      <div className="mt-6 flex flex-col items-center rounded-xl border border-dashed bg-card px-6 py-16 text-center">
        <div className="flex size-12 items-center justify-center rounded-full border">
          <Icon className="size-5 text-gold" />
        </div>
        <h2 className="mt-4 font-medium">No {item.label.toLowerCase()} yet</h2>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">{item.blurb}</p>
        <Button className="mt-6" disabled>Coming in Milestone {item.milestone}</Button>
        <Link href="/dashboard" className="mt-3 text-sm text-muted-foreground underline-offset-4 hover:underline">
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
