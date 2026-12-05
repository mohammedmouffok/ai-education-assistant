"use client";

import Link from "next/link";
import {
  LuBookOpen,
  LuChevronRight,
  LuCircleHelp,
  LuFlaskConical,
  LuLayoutDashboard,
  LuLightbulb,
  LuLogOut,
  LuMessageSquare,
  LuUser,
  LuWrench,
} from "react-icons/lu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { cn } from "@/lib/utils";

const itemBase =
  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function SessionSidebar({ profile, activeTab, onSelectTab, onTerminate, onNavigate }) {
  function choose(tab) {
    onSelectTab(tab);
    onNavigate?.();
  }

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="flex flex-col gap-4">
        {/* Top brand */}
        <div className="px-1">
          <Logo />
        </div>

        {/* Student information from form data */}
        <div className="rounded-xl border bg-background/70 p-3.5">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-brand">
              <LuUser aria-hidden className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {profile.firstName} {profile.lastName}
              </p>
              <p className="text-xs text-muted-foreground">
                Age {profile.age}
                {profile.sessionCode ? ` · ${profile.sessionCode}` : ""}
              </p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Main sidebar navigation banners */}
        <nav aria-label="Session navigation" className="flex flex-col gap-1.5">
          {/* Dashboard banner -> routes to /dashboard */}
          <Link
            href="/dashboard"
            onClick={() => onNavigate?.()}
            className={cn(itemBase, "text-muted-foreground hover:bg-accent hover:text-foreground")}
          >
            <LuLayoutDashboard aria-hidden className="size-4 shrink-0 text-brand" />
            <span className="flex-1">Dashboard</span>
            <LuChevronRight aria-hidden className="size-4 opacity-60" />
          </Link>

          {/* Chat bot banner */}
          <button
            type="button"
            onClick={() => choose("chat")}
            className={cn(
              itemBase,
              activeTab === "chat"
                ? "bg-secondary text-secondary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
          >
            <LuMessageSquare aria-hidden className="size-4 shrink-0 text-brand" />
            <span className="flex-1">Chat bot</span>
          </button>

          {/* Quiz banner */}
          <button
            type="button"
            onClick={() => choose("quiz")}
            className={cn(
              itemBase,
              activeTab === "quiz"
                ? "bg-secondary text-secondary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
          >
            <LuCircleHelp aria-hidden className="size-4 shrink-0 text-brand" />
            <span className="flex-1">Quiz</span>
          </button>

          {/* Recommendations banner */}
          <button
            type="button"
            onClick={() => choose("recommendations")}
            className={cn(
              itemBase,
              activeTab === "recommendations"
                ? "bg-secondary text-secondary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
          >
            <LuLightbulb aria-hidden className="size-4 shrink-0 text-brand" />
            <span className="flex-1">Recommendations</span>
          </button>

          {/* Pratique banner with Labs banner inside it */}
          <div className="mt-1 rounded-xl border bg-background/50 p-2">
            <div className="flex items-center gap-2 px-2 py-1 text-xs font-semibold text-muted-foreground">
              <LuWrench aria-hidden className="size-3.5 text-brand" />
              <span>Pratique</span>
            </div>
            <button
              type="button"
              onClick={() => choose("labs")}
              className={cn(
                itemBase,
                "mt-1 py-2",
                activeTab === "labs"
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <LuFlaskConical aria-hidden className="size-4 shrink-0 text-brand" />
              <span className="flex-1">Labs</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Bottom of sidebar: Module banner, Theme mode, Terminate session */}
      <div className="flex flex-col gap-3 pt-2">
        <Separator />

        <div className="flex flex-col gap-1.5 rounded-xl border bg-background/70 p-3">
          <span className="text-[11px] font-medium text-muted-foreground">Active module</span>
          <Badge variant="outline" className="w-full justify-start truncate py-1.5">
            <LuBookOpen aria-hidden className="shrink-0 text-brand" />
            <span className="truncate">
              {profile.sessionCode ? `${profile.module} · ${profile.sessionCode}` : profile.module}
            </span>
          </Badge>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg px-1">
          <span className="text-sm text-muted-foreground">Theme</span>
          <ThemeToggle />
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={onTerminate}
          className="w-full justify-start text-muted-foreground hover:text-foreground"
        >
          <LuLogOut aria-hidden className="size-4" />
          Terminate session
        </Button>
      </div>
    </div>
  );
}
