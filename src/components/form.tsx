"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export type FormState = { error?: string; message?: string; fields?: Record<string, string> } | undefined;

/** Label, input and an error message under it. Big enough to tap on a phone. */
export function Field({ label, name, error, hint, prefix, className, ...props }: React.ComponentProps<"input"> & {
  label: string; name: string; error?: string; hint?: string; prefix?: string;
}) {
  const id = props.id ?? name;
  const msg = error ?? hint;
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id} className="text-sm">{label}</Label>
      <div className="relative">
        {prefix && <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground">{prefix}</span>}
        <Input
          id={id}
          name={name}
          aria-invalid={!!error || undefined}
          aria-describedby={msg ? `${id}-msg` : undefined}
          className={cn("h-12 text-base lg:h-10", prefix && "pl-7")}
          {...props}
        />
      </div>
      {msg && <p id={`${id}-msg`} className={cn("text-sm", error ? "text-destructive" : "text-muted-foreground")}>{msg}</p>}
    </div>
  );
}

export function Select({ label, name, options, className, ...props }: React.ComponentProps<"select"> & {
  label: string; name: string; options: readonly (string | readonly [string, string])[];
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={name} className="text-sm">{label}</Label>
      <select
        id={name}
        name={name}
        className="h-12 w-full rounded-md border border-input bg-card px-3 text-base lg:h-10 lg:text-sm"
        {...props}
      >
        {options.map((o) => {
          const [value, text] = typeof o === "string" ? [o, o] : o;
          return <option key={value} value={value}>{text}</option>;
        })}
      </select>
    </div>
  );
}

export function SubmitButton({ children, pendingText, className }: { children: React.ReactNode; pendingText: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className={cn("h-12 w-full text-base lg:h-10 lg:text-sm", className)}>
      {pending ? pendingText : children}
    </Button>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  if (state?.error) return <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">{state.error}</p>;
  if (state?.message) return <p role="status" className="rounded-lg border bg-muted p-3 text-sm">{state.message}</p>;
  return null;
}
