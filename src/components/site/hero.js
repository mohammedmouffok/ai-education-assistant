import Link from "next/link";
import { LuArrowRight, LuCircleCheck, LuClock, LuSparkles } from "react-icons/lu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const checkIn = [
  { text: "Finish chapter 4 of Calculus", done: true },
  { text: "Practice quiz: derivatives (10 questions)", done: false },
  { text: "Review yesterday's physics notes", done: false },
];

export function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden border-b bg-gradient-to-b from-gradient-from to-gradient-to"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 md:py-28 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col items-start gap-6">
          <Badge variant="outline">
            <LuSparkles aria-hidden className="text-brand" />
            Your AI study supervisor
          </Badge>

          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Welcome to Learnwise, let&apos;s make studying feel easier.
          </h1>

          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
            Learnwise is an AI assistant that supervises your studies like a personal mentor.
            <br className="hidden sm:block" /> It plans your sessions, follows your progress, and guides you whenever you get stuck.
          </p>

          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/start">
                Start learning <LuArrowRight aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="#services">See services</a>
            </Button>
          </div>
        </div>

        {/* Small preview of what the supervisor shows a student */}
        <Card className="shadow-sm lg:justify-self-end lg:w-full lg:max-w-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Today&apos;s check-in</CardTitle>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <LuClock aria-hidden className="size-3.5" /> 45 min planned
              </span>
            </div>
            <CardDescription>Good morning, Sara. Here&apos;s your plan for today.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-3">
              {checkIn.map((item) => (
                <li key={item.text} className="flex items-start gap-3 text-sm">
                  <LuCircleCheck
                    aria-hidden
                    className={item.done ? "mt-0.5 size-4 shrink-0 text-brand" : "mt-0.5 size-4 shrink-0 text-muted-foreground/50"}
                  />
                  <span className={item.done ? "text-muted-foreground line-through" : ""}>
                    {item.text}
                    <span className="sr-only">{item.done ? " (done)" : " (to do)"}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-lg bg-muted p-3 text-sm leading-relaxed text-muted-foreground">
              &ldquo;You&apos;re 1 task ahead of last week. Try the quiz before your break.&rdquo;
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
