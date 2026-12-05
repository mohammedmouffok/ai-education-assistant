import { LuFileText, LuGraduationCap, LuGithub, LuLinkedin, LuMail, LuArrowUpRight } from "react-icons/lu";
import { Separator } from "@/components/ui/separator";

export function Footer() {
  return (
    <footer id="contact" className="mt-auto border-t border-border bg-background">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-9 sm:px-6 md:grid-cols-[1fr_auto_auto] md:items-center">
        <div>
          <div className="flex items-center gap-2.5 font-semibold tracking-tight text-foreground">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <LuGraduationCap aria-hidden className="size-[18px]" />
            </span>
            <span>Learnwise</span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Your learning, all in one place.
          </p>
        </div>
        <a href="https://example.com/cahier-des-charges" target="_blank" rel="noreferrer" className="inline-flex w-fit items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground shadow-sm transition hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <LuFileText aria-hidden className="size-4" /> Cahier des charges <LuArrowUpRight aria-hidden className="size-3.5 text-muted-foreground" />
        </a>
        <div className="flex items-center gap-2">
          <span className="mr-1 text-xs font-medium text-muted-foreground">Connect</span>
          <a href="mailto:mohammedl.mouffok@gmail.com" target="_blank" rel="noreferrer" aria-label="Email Learnwise" title="Email" className="grid size-9 place-items-center rounded-xl border border-border text-muted-foreground transition hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><LuMail className="size-4" /></a>
          <a href="https://github.com/mohammedmouffok/" target="_blank" rel="noreferrer" aria-label="Learnwise on GitHub" title="GitHub" className="grid size-9 place-items-center rounded-xl border border-border text-muted-foreground transition hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><LuGithub className="size-4" /></a>
          <a href="https://linkedin.com/in/mohammed-mouffok-4a7371325" target="_blank" rel="noreferrer" aria-label="Learnwise on LinkedIn" title="LinkedIn" className="grid size-9 place-items-center rounded-xl border border-border text-muted-foreground transition hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><LuLinkedin className="size-4" /></a>
        </div>
      </div>

      <Separator />

      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 py-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
        <p>© 2026 Learnwise. All rights reserved.</p>
        <p>Designed and developed by <span className="font-semibold text-foreground">DMS TEAM</span></p>
      </div>
    </footer>
  );
}
