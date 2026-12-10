"use client";

import { useActionState } from "react";
import { toast } from "sonner";
import { Field, FormMessage, SubmitButton } from "@/components/form";
import { createShop, renameShop, type ActionResult } from "@/app/(app)/actions";

export function ShopNameForm({ name }: { name?: string }) {
  const [state, action] = useActionState<ActionResult, FormData>(async (prev, fd) => {
    const res = name === undefined ? await createShop(prev, fd) : await renameShop(prev, fd);
    if (res?.id && name !== undefined) toast.success("Shop name saved");
    return res;
  }, undefined);
  return (
    <form action={action} className="space-y-4">
      <FormMessage state={state?.error ? state : undefined} />
      <Field label="Shop name" name="name" required maxLength={80} defaultValue={name} error={state?.fieldErrors?.name} autoCapitalize="words" placeholder="Juan’s Watches" />
      <SubmitButton pendingText="Saving…">{name === undefined ? "Open my shop" : "Save name"}</SubmitButton>
    </form>
  );
}
