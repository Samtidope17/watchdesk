"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Camera, X } from "lucide-react";
import { Field, FormMessage, Select } from "@/components/form";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { saveWatch, type ActionResult } from "@/app/(app)/actions";
import { formatPeso, type Centavos } from "@/lib/money";
import { uploadPhotos } from "@/lib/photos";
import { boxPapersOptions, conditions, todayIn, type Watch } from "@/lib/watch";
import { cn } from "@/lib/utils";

export const pesoInput = (c: Centavos | null | undefined) => (c ? formatPeso(c).replace(/[₱,]/g, "") : "");

type Props = {
  workspaceId: string;
  watch?: Watch;
  serial?: string | null;
  isAdmin: boolean;
  photoCount?: number;
};

export function WatchForm({ workspaceId, watch, serial, isAdmin, photoCount = 0 }: Props) {
  const router = useRouter();
  const [ownership, setOwnership] = useState(watch?.ownership ?? "owned");
  const [files, setFiles] = useState<File[]>([]);
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach(URL.revokeObjectURL), [previews]);

  const [state, action, pending] = useActionState<ActionResult, FormData>(async (prev, fd) => {
    const res = await saveWatch(prev, fd);
    if (res?.id && !res.error) {
      if (files.length) {
        toast.loading(`Uploading ${files.length} ${files.length === 1 ? "photo" : "photos"}…`, { id: "upload" });
        const failed = await uploadPhotos(workspaceId, res.id, files, photoCount);
        toast.dismiss("upload");
        if (failed) toast.error(`${failed} ${failed === 1 ? "photo" : "photos"} didn't upload. Add them again from the watch page.`);
      }
      toast.success(watch ? "Changes saved" : "Watch added");
      router.push(`/inventory/${res.id}`);
    }
    return res;
  }, undefined);
  const fe = state?.fieldErrors ?? {};
  const v = (k: keyof Watch) => (watch?.[k] ?? "") as string;

  return (
    <form action={action} noValidate className="space-y-6 pb-24 lg:pb-0">
      {watch && <input type="hidden" name="id" value={watch.id} />}
      <FormMessage state={state} />

      <section className="space-y-3">
        <Label className="text-sm">{watch ? "Add more photos" : "Photos"}</Label>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {previews.map((src, i) => (
            <div key={src} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`New photo ${i + 1}`} className="aspect-square w-full rounded-lg border object-cover" />
              <button
                type="button"
                aria-label={`Remove photo ${i + 1}`}
                onClick={() => setFiles(files.filter((_, j) => j !== i))}
                className="absolute top-1 right-1 flex size-9 items-center justify-center rounded-full bg-black/70 text-white"
              >
                <X className="size-4" />
              </button>
            </div>
          ))}
          <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-input text-sm text-muted-foreground active:bg-accent">
            <Camera className="size-6 text-gold" />
            {files.length || photoCount ? "Add more" : "Add photos"}
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(e) => {
                setFiles([...files, ...Array.from(e.target.files ?? [])].slice(0, 12));
                e.target.value = "";
              }}
            />
          </label>
        </div>
        {!watch && <p className="text-sm text-muted-foreground">The first photo is the cover. Take them now or pick from your gallery.</p>}
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <Field label="Brand" name="brand" required defaultValue={v("brand")} error={fe.brand} autoCapitalize="words" placeholder="Rolex" />
        <Field label="Model" name="model" required defaultValue={v("model")} error={fe.model} autoCapitalize="words" placeholder="Submariner Date" />
        <Field label="Reference (optional)" name="reference" defaultValue={v("reference")} autoCapitalize="characters" placeholder="126610LN" />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Year" name="year" inputMode="numeric" maxLength={4} defaultValue={watch?.year ?? ""} error={fe.year} placeholder="2022" />
          <Field label="Dial" name="dial" defaultValue={v("dial")} placeholder="Black" />
        </div>
        <Select label="Condition" name="condition" defaultValue={watch?.condition ?? ""} options={[["", "Not set"], ...conditions.map((c) => [c, c] as const)]} />
        <Select label="Box and papers" name="box_papers" defaultValue={watch?.box_papers ?? "Watch only"} options={boxPapersOptions} />
      </section>

      <section className="space-y-4">
        <fieldset>
          <legend className="text-sm font-medium">Whose watch is it?</legend>
          <div className="mt-1.5 grid grid-cols-2 gap-2" role="radiogroup">
            {([["owned", "I own it"], ["consigned", "Consigned"]] as const).map(([value, label]) => (
              <label
                key={value}
                className={cn(
                  "flex h-12 cursor-pointer items-center justify-center rounded-md border border-input bg-card text-base font-medium has-[:checked]:border-foreground has-[:checked]:bg-primary has-[:checked]:text-primary-foreground",
                  watch?.status === "sold" && "pointer-events-none opacity-60",
                )}
              >
                <input type="radio" name="ownership" value={value} checked={ownership === value} onChange={() => setOwnership(value)} className="sr-only" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid grid-cols-2 gap-3">
          {ownership === "owned" ? (
            <Field label="What you paid" name="purchase_cost" prefix="₱" inputMode="decimal" defaultValue={pesoInput(watch?.purchase_cost_cents)} error={fe.purchase_cost} />
          ) : (
            <Field label="Payout to owner" name="consignor_payout" prefix="₱" inputMode="decimal" defaultValue={pesoInput(watch?.consignor_payout_cents)} error={fe.consignor_payout} />
          )}
          <Field label="Extra costs" name="other_costs" prefix="₱" inputMode="decimal" defaultValue={pesoInput(watch?.other_costs_cents)} error={fe.other_costs} hint="Service, polish, shipping" />
          <Field label="Asking price" name="asking" prefix="₱" inputMode="decimal" defaultValue={pesoInput(watch?.asking_cents)} error={fe.asking} />
          <Field label="Lowest price" name="min_price" prefix="₱" inputMode="decimal" defaultValue={pesoInput(watch?.min_price_cents)} error={fe.min_price} hint="Only you see this" />
        </div>
        {watch?.status === "sold" && <p className="text-sm text-muted-foreground">This watch is sold. Changing its cost here doesn’t change the profit already recorded for the sale.</p>}
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {watch?.status !== "sold" && watch?.status !== "archived" && (
          <Select label="Status" name="status" defaultValue={watch?.status ?? "available"} options={[["available", "Available"], ["reserved", "Reserved"], ["incoming", "Incoming (not arrived yet)"]]} />
        )}
        <Field label="Date acquired" name="acquired_on" type="date" defaultValue={watch?.acquired_on ?? todayIn("Asia/Manila")} error={fe.acquired_on} />
        <Field label={ownership === "owned" ? "Bought from (optional)" : "Owner’s name"} name="supplier" defaultValue={v("supplier")} autoCapitalize="words" />
        {isAdmin && <Field label="Serial number (optional)" name="serial" defaultValue={serial ?? ""} hint="Only you and admins can see it" autoCapitalize="characters" />}
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="notes" className="text-sm">Notes (optional)</Label>
          <textarea id="notes" name="notes" rows={3} defaultValue={v("notes")} className="w-full rounded-md border border-input bg-card px-3 py-2 text-base" />
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 flex gap-2 border-t bg-background px-4 py-3 lg:static lg:border-0 lg:bg-transparent lg:p-0">
        <Button type="button" variant="outline" className="h-12 flex-1 text-base lg:h-10 lg:flex-none lg:text-sm" onClick={() => router.back()}>Cancel</Button>
        <Button type="submit" disabled={pending} className="h-12 flex-[2] text-base lg:h-10 lg:flex-none lg:px-8 lg:text-sm">
          {pending ? "Saving…" : watch ? "Save changes" : "Add watch"}
        </Button>
      </div>
    </form>
  );
}
