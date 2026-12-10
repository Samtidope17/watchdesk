"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { FormState } from "@/components/form";
import { safeNext } from "@/lib/safe-next";
import { createClient } from "@/server/supabase";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length <= 254;

async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") || host?.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function login(_: FormState, f: FormData): Promise<FormState> {
  const email = str(f, "email");
  const fields = { email };
  if (!isEmail(email)) return { error: "Enter your email address, like name@gmail.com.", fields };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password: String(f.get("password") ?? "") });
  if (error) {
    if (error.code === "email_not_confirmed") {
      return { error: "Please confirm your email first. Open the link we emailed you, then log in.", fields };
    }
    if (error.status === 429) return { error: "Too many tries. Wait a few minutes, then try again.", fields };
    return { error: "Wrong email or password. Check both and try again.", fields };
  }
  redirect(safeNext(str(f, "next")));
}

export async function signup(_: FormState, f: FormData): Promise<FormState> {
  const email = str(f, "email");
  const password = String(f.get("password") ?? "");
  const fields = { email };
  if (!isEmail(email)) return { error: "Enter your email address, like name@gmail.com.", fields };
  if (password.length < 8) return { error: "Use a password with at least 8 characters.", fields };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${await origin()}/auth/confirm` },
  });
  if (error) {
    if (error.code === "weak_password") return { error: "That password is too easy to guess. Try a longer one.", fields };
    if (error.status === 429) return { error: "Too many sign-ups from here. Wait a few minutes, then try again.", fields };
    return { error: "We couldn't create your account. Check your email address and try again.", fields };
  }
  // With email confirmation turned off in Supabase, sign-up logs the user straight in.
  if (data.session) redirect("/onboarding");
  return { message: `Almost done! We sent a link to ${email}. Open it on this phone to confirm your email.` };
}

export async function forgotPassword(_: FormState, f: FormData): Promise<FormState> {
  const email = str(f, "email");
  if (!isEmail(email)) return { error: "Enter your email address, like name@gmail.com.", fields: { email } };
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${await origin()}/auth/confirm?next=/reset-password` });
  // Same answer whether or not the account exists, so nobody can check who has an account.
  return { message: `If ${email} has a WatchDesk account, a reset link is on its way. Check your inbox and spam folder.` };
}

export async function resetPassword(_: FormState, f: FormData): Promise<FormState> {
  const password = String(f.get("password") ?? "");
  if (password.length < 8) return { error: "Use a password with at least 8 characters." };
  if (password !== String(f.get("confirm") ?? "")) return { error: "The two passwords don't match." };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") return { error: "That's your current password. Choose a new one." };
    return { error: "Your reset link has expired. Ask for a new one from the login page." };
  }
  redirect("/dashboard");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
