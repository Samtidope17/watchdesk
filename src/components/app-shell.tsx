"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { CalendarClock, LayoutDashboard, LogOut, Menu, Moon, Plus, Receipt, Search, Sun, Wallet, Watch } from "lucide-react";
import { signOut } from "@/app/(auth)/actions";
import { Wordmark } from "@/components/wordmark";
import { nav } from "@/components/nav";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";

const isActive = (path: string, href: string) => path === href || path.startsWith(href + "/");

const comingSoon = (what: string) =>
  toast(`${what} are coming soon`, { description: "The first beta covers inventory and sales." });

function addActions(onSell: () => void, onAdd: () => void) {
  return [
    { label: "Add watch", note: "New stock", icon: Watch, run: onAdd },
    { label: "Record sale", note: "Sold a watch", icon: Receipt, run: onSell },
    { label: "Reservation", note: "Deposit or layaway", icon: CalendarClock, run: () => comingSoon("Reservations") },
    { label: "Expense", note: "Shipping, service", icon: Wallet, run: () => comingSoon("Expenses") },
  ];
}

/** `shop` is the shop name, streamed in from the server. */
export function AppShell({ children, shop }: { children: ReactNode; shop: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (href: string) => {
    setPaletteOpen(false);
    setMoreOpen(false);
    router.push(href);
  };
  const startSale = () => {
    router.push("/inventory");
    toast("Pick the watch you sold", { description: "Then press Record sale on its page." });
  };
  const actions = addActions(startSale, () => router.push("/inventory/new"));
  const toggleTheme = () => setTheme(resolvedTheme === "dark" ? "light" : "dark");

  return (
    <div className="flex min-h-dvh">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r bg-card lg:flex">
        <div className="flex h-14 items-center px-5">
          <Wordmark />
        </div>
        <nav aria-label="Main" className="flex-1 space-y-0.5 px-3 py-2">
          {nav.map(({ href, label, icon: Icon }) => {
            const active = isActive(path, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-9 items-center gap-3 rounded-md px-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
                  active && "bg-accent font-medium text-foreground",
                )}
              >
                {active && <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-gold" aria-hidden />}
                <Icon className="size-4" />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t p-3">
          <div className="flex items-center gap-3 rounded-md px-2 py-1.5">
            <div className="min-w-0 flex-1 text-sm">
              <div className="truncate font-medium">{shop}</div>
              <div className="text-xs text-muted-foreground">Free beta</div>
            </div>
            <form action={signOut}>
              <Button type="submit" variant="ghost" size="icon" aria-label="Log out" title="Log out"><LogOut /></Button>
            </form>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur lg:px-8">
          <div className="lg:hidden">
            <Wordmark />
          </div>
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="ml-auto flex h-11 min-w-11 items-center justify-center gap-2 rounded-md border whitespace-nowrap bg-card px-3 text-sm text-muted-foreground transition-colors hover:text-foreground lg:ml-0 lg:h-9 lg:w-80 lg:justify-start"
          >
            <Search className="size-4 shrink-0" />
            <span className="hidden sm:inline">Search watches and pages</span>
            <kbd className="ml-auto hidden shrink-0 rounded border bg-muted px-1.5 font-sans text-[11px] lg:inline">Ctrl K</kbd>
            <span className="sr-only sm:hidden">Search</span>
          </button>
          <div className="flex items-center gap-2 lg:ml-auto">
            <Button variant="ghost" size="icon" className="size-11 lg:size-9" onClick={toggleTheme} aria-label="Switch light or dark mode">
              <Sun className="hidden dark:block" />
              <Moon className="dark:hidden" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="hidden lg:inline-flex">
                  <Plus /> New
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                {actions.map((a) => (
                  <DropdownMenuItem key={a.label} onSelect={a.run}>
                    <a.icon /> {a.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 px-4 pt-4 pb-28 lg:px-8 lg:pt-6 lg:pb-12">{children}</main>
      </div>

      {/* Mobile bottom bar */}
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
        <div className="grid h-16 grid-cols-5">
          <MobileTab href="/dashboard" label="Home" icon={LayoutDashboard} active={isActive(path, "/dashboard")} />
          <MobileTab href="/inventory" label="Inventory" icon={Watch} active={isActive(path, "/inventory")} />
          <div className="flex items-center justify-center">
            <button type="button" aria-label="Add" onClick={() => setAddOpen(true)} className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-gold/60 ring-offset-2 ring-offset-card">
                <Plus className="size-6" />
              </button>
          </div>
          <MobileTab href="/sales" label="Sales" icon={Receipt} active={isActive(path, "/sales")} />
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className="flex flex-col items-center justify-center gap-1 text-xs text-muted-foreground"
          >
            <Menu className="size-5" />
            More
          </button>
        </div>
      </nav>

      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent side="bottom" className="rounded-t-xl pb-[env(safe-area-inset-bottom)]">
          <SheetHeader>
            <SheetTitle>More</SheetTitle>
          </SheetHeader>
          <div className="grid grid-cols-3 gap-2 px-4 pb-6">
            {nav.filter((n) => !["/dashboard", "/inventory", "/sales"].includes(n.href)).map(({ href, label, icon: Icon }) => (
              <button
                key={href}
                type="button"
                onClick={() => go(href)}
                className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl border bg-card px-2 py-4 text-sm active:bg-accent"
              >
                <Icon className="size-5 text-muted-foreground" />
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between border-t px-4 pt-4 pb-6">
            <div className="min-w-0 text-sm">
              <div className="truncate font-medium">{shop}</div>
              <div className="text-xs text-muted-foreground">Free beta</div>
            </div>
            <form action={signOut}>
              <Button type="submit" variant="outline" className="h-11"><LogOut /> Log out</Button>
            </form>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={addOpen} onOpenChange={setAddOpen}>
        <SheetContent side="bottom" className="rounded-t-xl pb-[env(safe-area-inset-bottom)]">
          <SheetHeader>
            <SheetTitle>Add</SheetTitle>
          </SheetHeader>
          <div className="grid grid-cols-2 gap-3 px-4 pb-6">
            {actions.map((a) => (
              <button
                key={a.label}
                type="button"
                onClick={() => { setAddOpen(false); a.run(); }}
                className="flex min-h-24 flex-col items-start justify-between gap-3 rounded-xl border bg-card p-4 text-left active:bg-accent"
              >
                <a.icon className="size-6 text-gold" />
                <span>
                  <span className="block text-base font-medium">{a.label}</span>
                  <span className="block text-sm text-muted-foreground">{a.note}</span>
                </span>
              </button>
            ))}
          </div>
        </SheetContent>
      </Sheet>

      <CommandDialog open={paletteOpen} onOpenChange={setPaletteOpen} title="Search" description="Search watches, pages and actions">
        <CommandInput placeholder="Brand, model, reference…" value={search} onValueChange={setSearch} />
        <CommandList>
          <CommandEmpty>No matches. Try a brand or reference number.</CommandEmpty>
          {search.trim() && (
            <CommandGroup heading="Watches">
              <CommandItem value={`search ${search}`} onSelect={() => go(`/inventory?q=${encodeURIComponent(search.trim())}`)}>
                <Search />
                Search inventory for “{search.trim()}”
              </CommandItem>
            </CommandGroup>
          )}
          <CommandGroup heading="Go to">
            {nav.map(({ href, label, icon: Icon }) => (
              <CommandItem key={href} value={`Go to ${label}`} onSelect={() => go(href)}>
                <Icon />
                {label}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Actions">
            <CommandItem value="Switch theme light dark" onSelect={() => { toggleTheme(); setPaletteOpen(false); }}>
              <Moon />
              Switch light / dark
              <CommandShortcut>Theme</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  );
}

function MobileTab({ href, label, icon: Icon, active }: { href: string; label: string; icon: typeof Watch; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn("flex flex-col items-center justify-center gap-1 text-xs text-muted-foreground", active && "text-foreground")}
    >
      <Icon className={cn("size-5", active && "text-gold")} />
      {label}
    </Link>
  );
}
