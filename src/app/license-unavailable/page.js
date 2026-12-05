import Link from "next/link";
import { LuArrowLeft, LuClock3, LuKeyRound } from "react-icons/lu";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/logo";

export const metadata = {
  title: "Licenses unavailable — Learnwise",
  description: "School license purchasing is not available yet.",
};

export default function LicenseUnavailablePage() {
  return (
    <main className="flex min-h-dvh flex-col bg-background">
      <header className="border-b border-border px-4 py-4 sm:px-6">
        <div className="mx-auto max-w-6xl"><Logo href="/" /></div>
      </header>
      <section className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-lg text-center">
          <span className="mx-auto mb-6 grid size-16 place-items-center rounded-2xl bg-secondary text-brand">
            <LuKeyRound aria-hidden className="size-7" />
          </span>
          <p className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <LuClock3 aria-hidden className="size-3.5" /> Coming soon
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">School licenses aren&apos;t available yet</h1>
          <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
            We&apos;re still preparing license purchasing for schools. Please check back later.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href="/"><LuArrowLeft aria-hidden />Back to home</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
