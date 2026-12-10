import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/server/supabase";
import { safeNext } from "@/lib/safe-next";

/** Email links (confirm sign-up, reset password) land here, sign the person in, then continue. */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const tokenHash = q.get("token_hash");
  const type = q.get("type") as EmailOtpType | null;
  const code = q.get("code");
  const next = safeNext(q.get("next"));
  const supabase = await createClient();

  const { error } = tokenHash && type
    ? await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
    : code
      ? await supabase.auth.exchangeCodeForSession(code)
      : { error: new Error("missing token") };

  // Build from the Host header: request.url can name a different host in local dev, which would drop the new cookie.
  const base = `${request.nextUrl.protocol}//${request.headers.get("host") ?? request.nextUrl.host}`;
  // Supabase confirms the email before redirecting here with a code; the code only works in the browser that
  // signed up. Opened elsewhere (e.g. inside the Gmail app), the email is still confirmed: ask them to log in.
  const failed = code && !tokenHash ? "/login?error=other-browser" : "/login?error=link";
  return NextResponse.redirect(new URL(error ? failed : next, base));
}
