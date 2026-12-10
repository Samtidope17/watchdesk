import { redirect } from "next/navigation";

// shortcut: no marketing page yet; signed-in dealers land on the dashboard (the proxy sends others to login). Add one before public launch.
export default function Home() {
  redirect("/dashboard");
}
