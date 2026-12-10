import { Wordmark } from "@/components/wordmark";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex min-h-dvh flex-col items-center px-4 pt-12 pb-10 sm:justify-center sm:pt-0">
      <Wordmark className="text-4xl" />
      <div className="mt-8 w-full max-w-sm rounded-xl border bg-card p-5 sm:p-6">{children}</div>
    </main>
  );
}
