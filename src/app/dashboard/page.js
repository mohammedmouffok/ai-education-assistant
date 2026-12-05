"use client";

import Link from "next/link";
import { LuArrowLeft, LuBookOpen, LuCircleHelp, LuFlaskConical, LuMessageSquare, LuUser } from "react-icons/lu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { LABS_BY_MODULE, QUIZZES_BY_MODULE } from "@/lib/session-content";
import { useSessionHydrated } from "@/store/use-session-hydrated";
import { useSessionStore } from "@/store/use-session-store";

export default function DashboardPage() {
  const hydrated = useSessionHydrated();
  const profile = useSessionStore((s) => s.profile);
  const quizResult = useSessionStore((s) => s.quizResult);
  const recommendationsData = useSessionStore((s) => s.recommendationsData);

  const quizCount = profile ? (QUIZZES_BY_MODULE[profile.module]?.questions.length ?? 0) : 0;
  const labCount = profile ? (LABS_BY_MODULE[profile.module]?.length ?? 0) : 0;
  const recCount = recommendationsData?.recommendations?.length ?? 0;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo />
          <div className="flex items-center gap-1">
            <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
              <Link href="/session">
                <LuArrowLeft aria-hidden /> Back to session
              </Link>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6">
        {!hydrated ? (
          <div className="flex-1" aria-busy="true" />
        ) : !profile ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="flex max-w-sm flex-col items-center gap-4 text-center">
              <h1 className="text-2xl font-semibold tracking-tight">No active session</h1>
              <p className="text-muted-foreground">
                Start a study session first to see your student dashboard.
              </p>
              <Button asChild>
                <Link href="/start">Start a session</Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-semibold tracking-tight">
                  Welcome back, {profile.firstName} {profile.lastName}
                </h1>
                <p className="mt-1 text-muted-foreground">
                  Here is your current study overview for {profile.module}.
                </p>
              </div>
              <Button asChild>
                <Link href="/session">
                  <LuMessageSquare aria-hidden />
                  Return to AI chat
                </Link>
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader>
                  <span className="grid size-10 place-items-center rounded-lg bg-secondary text-brand">
                    <LuUser aria-hidden className="size-5" />
                  </span>
                  <CardTitle className="mt-2 text-base">Student</CardTitle>
                  <CardDescription>
                    {profile.firstName} {profile.lastName} · Age {profile.age}
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card>
                <CardHeader>
                  <span className="grid size-10 place-items-center rounded-lg bg-secondary text-brand">
                    <LuBookOpen aria-hidden className="size-5" />
                  </span>
                  <CardTitle className="mt-2 text-base">Active module</CardTitle>
                  <CardDescription className="flex flex-wrap items-center gap-2">
                    <span>{profile.module}</span>
                    {profile.sessionCode && <Badge variant="outline">{profile.sessionCode}</Badge>}
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card>
                <CardHeader>
                  <span className="grid size-10 place-items-center rounded-lg bg-secondary text-brand">
                    <LuCircleHelp aria-hidden className="size-5" />
                  </span>
                  <CardTitle className="mt-2 text-base">Module quiz</CardTitle>
                  <CardDescription>
                    {quizResult
                      ? `Last score: ${quizResult.score} · ${quizResult.weak?.length ?? 0} weak topics`
                      : `${quizCount} sample questions or AI quiz ready`}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild variant="outline" size="sm">
                    <Link href="/session">Open session</Link>
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <span className="grid size-10 place-items-center rounded-lg bg-secondary text-brand">
                    <LuFlaskConical aria-hidden className="size-5" />
                  </span>
                  <CardTitle className="mt-2 text-base">Pratique · Labs</CardTitle>
                  <CardDescription>
                    {recCount > 0
                      ? `${labCount} labs · ${recCount} AI recommendations ready`
                      : `${labCount} hands-on labs available`}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild variant="outline" size="sm">
                    <Link href="/session">Open labs</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
