"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { setStatus, voidSale } from "@/app/(app)/actions";
import type { Status } from "@/lib/watch";

export function ArchiveButton({ id, name, status }: { id: string; name: string; status: Status }) {
  const [busy, start] = useTransition();
  const restore = status === "archived";
  const go = () => start(async () => {
    const res = await setStatus([id], restore ? "available" : "archived");
    if (res?.error) toast.error(res.error);
    else toast.success(restore ? `${name} is back in stock` : `${name} archived`);
  });
  if (restore) return <Button variant="outline" className="h-11" disabled={busy} onClick={go}>Restore to stock</Button>;
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className="h-11" disabled={busy}>Archive</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Archive {name}?</AlertDialogTitle>
          <AlertDialogDescription>It will be hidden from your stock and totals. You can restore it from the Archived filter.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-11">Keep</AlertDialogCancel>
          <AlertDialogAction className="h-11" onClick={go}>Archive</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function VoidSaleButton({ saleId, name }: { saleId: string; name: string }) {
  const [busy, start] = useTransition();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className="h-11" disabled={busy}>Void sale</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Void the sale of {name}?</AlertDialogTitle>
          <AlertDialogDescription>
            Use this if the sale was a mistake or the buyer backed out. The sale stays in your records marked “voided”, it no
            longer counts in your totals, and the watch goes back to Available. A trade-in watch from this sale stays in stock.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-11">Keep sale</AlertDialogCancel>
          <AlertDialogAction className="h-11 bg-destructive text-white hover:bg-destructive/90" onClick={() => start(async () => {
            const res = await voidSale(saleId);
            if (res?.error) toast.error(res.error);
            else toast.success("Sale voided. The watch is available again.");
          })}>Void sale</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
