"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { Field, FormMessage, SubmitButton, type FormState } from "@/components/form";
import { forgotPassword, login, resetPassword, signup } from "./actions";

const linkClass = "inline-flex min-h-11 items-center font-medium underline underline-offset-4";

export function LoginForm() {
  const params = useSearchParams();
  const [state, action] = useActionState<FormState, FormData>(login, undefined);
  const linkError = state ?? (
    params.get("error") === "link" ? { error: "That link has expired or was already used. Log in, or ask for a new link." }
    : params.get("error") === "other-browser" ? { message: "If this was your sign-up link, your email is confirmed. Log in below. (For a password reset, open the link on the same phone and browser where you asked for it.)" }
    : undefined);
  return (
    <form action={action} className="space-y-4">
      <h1 className="text-xl font-semibold">Log in</h1>
      <FormMessage state={linkError} />
      <input type="hidden" name="next" value={params.get("next") ?? ""} />
      <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" required defaultValue={state?.fields?.email} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required />
      <SubmitButton pendingText="Logging in…">Log in</SubmitButton>
      <div className="flex flex-col items-center text-sm">
        <Link href="/forgot-password" className={linkClass}>Forgot password?</Link>
        <p className="text-muted-foreground">New here? <Link href="/signup" className={linkClass}>Create an account</Link></p>
      </div>
    </form>
  );
}

export function SignupForm() {
  const [state, action] = useActionState<FormState, FormData>(signup, undefined);
  if (state?.message) return <Done title="Check your email" state={state} />;
  return (
    <form action={action} className="space-y-4">
      <h1 className="text-xl font-semibold">Create your account</h1>
      <p className="text-sm text-muted-foreground">Free during the beta. You can add your shop name next.</p>
      <FormMessage state={state} />
      <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" required defaultValue={state?.fields?.email} />
      <Field label="Password" name="password" type="password" autoComplete="new-password" required minLength={8} hint="At least 8 characters." />
      <SubmitButton pendingText="Creating account…">Create account</SubmitButton>
      <p className="text-center text-sm text-muted-foreground">Have an account? <Link href="/login" className={linkClass}>Log in</Link></p>
    </form>
  );
}

export function ForgotForm() {
  const [state, action] = useActionState<FormState, FormData>(forgotPassword, undefined);
  if (state?.message) return <Done title="Check your email" state={state} />;
  return (
    <form action={action} className="space-y-4">
      <h1 className="text-xl font-semibold">Reset your password</h1>
      <p className="text-sm text-muted-foreground">We’ll email you a link to choose a new one.</p>
      <FormMessage state={state} />
      <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" required defaultValue={state?.fields?.email} />
      <SubmitButton pendingText="Sending…">Send reset link</SubmitButton>
      <p className="text-center text-sm"><Link href="/login" className={linkClass}>Back to log in</Link></p>
    </form>
  );
}

export function ResetForm() {
  const [state, action] = useActionState<FormState, FormData>(resetPassword, undefined);
  return (
    <form action={action} className="space-y-4">
      <h1 className="text-xl font-semibold">Choose a new password</h1>
      <FormMessage state={state} />
      <Field label="New password" name="password" type="password" autoComplete="new-password" required minLength={8} hint="At least 8 characters." />
      <Field label="Type it again" name="confirm" type="password" autoComplete="new-password" required minLength={8} />
      <SubmitButton pendingText="Saving…">Save password</SubmitButton>
    </form>
  );
}

function Done({ title, state }: { title: string; state: FormState }) {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">{title}</h1>
      <FormMessage state={state} />
      <p className="text-center text-sm"><Link href="/login" className={linkClass}>Back to log in</Link></p>
    </div>
  );
}
