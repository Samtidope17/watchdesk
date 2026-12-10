// shortcut: placeholder home until the design prototype (Milestone 1) is approved.
export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center px-6">
      <div className="max-w-md text-center">
        <h1 className="font-display text-5xl tracking-tight">WATCHDESK</h1>
        <div className="mx-auto mt-4 h-px w-12 bg-gold" />
        <p className="mt-4 text-muted-foreground">
          Inventory, sales and profit for independent watch dealers. Private beta in preparation.
        </p>
      </div>
    </main>
  );
}
