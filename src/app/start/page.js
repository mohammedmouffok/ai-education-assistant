import Link from "next/link";
import { LuArrowLeft } from "react-icons/lu";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { StartForm } from "@/components/start/start-form";

export const metadata = {
  title: "Get started — Learnwise",
  description: "Enter your information to start a study session with your AI supervisor.",
};

export default function StartPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-gradient-to-b from-gradient-from to-gradient-to">
      <header className="border-b bg-background/70 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <div className="flex items-center gap-1">
            <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
              <Link href="/">
                <LuArrowLeft aria-hidden /> Back to home
              </Link>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:py-16">
        <StartForm />
      </main>
    </div>
  );
}
