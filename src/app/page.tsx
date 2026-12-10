import { redirect } from "next/navigation";

// shortcut: no marketing page yet; the prototype opens on the dashboard. Replace before public beta.
export default function Home() {
  redirect("/dashboard");
}
