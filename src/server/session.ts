import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "./supabase";

export type Role = "owner" | "admin" | "staff" | "viewer";

/** The signed-in user and their shop. Redirects to login, or to shop setup if they have none yet. */
export const getSession = cache(async () => {
  const supabase = await createClient();
  // getClaims checks the signed token locally instead of a round trip to Supabase Auth on every page.
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");
  const user = { id: data.claims.sub, email: data.claims.email };
  const { data: member } = await supabase
    .from("workspace_members")
    .select("role, workspace:workspaces(id, name, time_zone, plan)")
    .eq("user_id", user.id)
    .order("created_at")
    .limit(1)
    .maybeSingle();
  return { supabase, user, member };
});

export async function requireWorkspace() {
  const { supabase, user, member } = await getSession();
  const workspace = member?.workspace as { id: string; name: string; time_zone: string; plan: string } | null | undefined;
  if (!member || !workspace) redirect("/onboarding");
  const role = member.role as Role;
  return { supabase, user, workspace, role, canEdit: role !== "viewer", isAdmin: role === "owner" || role === "admin" };
}
