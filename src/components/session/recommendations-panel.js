"use client";

import { useState } from "react";
import {
  LuCircleAlert,
  LuCircleCheck,
  LuLightbulb,
  LuLoader,
  LuRefreshCw,
  LuSearch,
  LuSparkles,
} from "react-icons/lu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fetchRecommendations, getApiErrorMessage } from "@/lib/api";
import { useSessionStore } from "@/store/use-session-store";

export function RecommendationsPanel({ moduleName }) {
  const profile = useSessionStore((s) => s.profile);
  const storedQuizSessionId = useSessionStore((s) => s.quizSessionId);
  const setQuizSessionId = useSessionStore((s) => s.setQuizSessionId);
  const data = useSessionStore((s) => s.recommendationsData) ?? null;
  const setData = useSessionStore((s) => s.setRecommendationsData);

  const quizSessionId = storedQuizSessionId ?? profile?.sessionCode ?? "";

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const trimmedSessionId = quizSessionId.trim();

  async function handleFetch() {
    if (!trimmedSessionId) {
      setError("Enter your evaluation session ID first.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetchRecommendations(trimmedSessionId);
      setData(res);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load recommendations."));
    } finally {
      setLoading(false);
    }
  }

  const items = Array.isArray(data?.recommendations) ? data.recommendations : [];

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-2">
        <Badge variant="outline">
          <LuLightbulb aria-hidden className="text-brand" />
          Personalized study plan
        </Badge>
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {moduleName} Recommendations
        </h2>
        <p className="text-sm text-muted-foreground">
          Targeted advice, practice exercises, and search keywords for topics below 60%.
        </p>
      </div>

      {/* Evaluation Session ID + Fetch action */}
      <Card className="mb-6 gap-4 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex flex-1 flex-col gap-1.5">
            <Label htmlFor="rec-session-id">Evaluation Session ID</Label>
            <Input
              id="rec-session-id"
              value={quizSessionId}
              onChange={(e) => setQuizSessionId(e.target.value)}
              placeholder="Paste your evaluation sessionId"
              className="font-mono text-sm"
            />
          </div>
          <Button
            type="button"
            onClick={handleFetch}
            disabled={loading || !trimmedSessionId}
            className="h-11 shrink-0"
          >
            {loading ? (
              <>
                <LuLoader aria-hidden className="size-4 animate-spin" />
                Loading…
              </>
            ) : data ? (
              <>
                <LuRefreshCw aria-hidden className="size-4" />
                Refresh
              </>
            ) : (
              <>
                <LuSparkles aria-hidden className="size-4" />
                Get recommendations
              </>
            )}
          </Button>
        </div>
      </Card>

      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-600/40 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-500/40 dark:bg-red-950/40 dark:text-red-200"
        >
          <LuCircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading recommendations">
          {[1, 2].map((n) => (
            <Card key={n} className="gap-3 p-6">
              <div className="h-5 w-44 animate-pulse rounded bg-muted" />
              <div className="h-4 w-full animate-pulse rounded bg-muted/70" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-muted/70" />
              <div className="mt-2 h-16 w-full animate-pulse rounded-lg bg-muted/60" />
            </Card>
          ))}
        </div>
      )}

      {!loading && !data && (
        <Card className="items-center py-12 text-center">
          <CardHeader className="items-center">
            <span className="grid size-12 place-items-center rounded-xl bg-secondary text-brand">
              <LuLightbulb aria-hidden className="size-6" />
            </span>
            <CardTitle className="mt-2 text-lg">No recommendations loaded yet</CardTitle>
            <CardDescription className="max-w-md">
              Click <strong>Get recommendations</strong> above after finishing your evaluation or quiz.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {!loading && data && items.length === 0 && (
        <Card className="items-center py-12 text-center">
          <CardHeader className="items-center">
            <span className="grid size-12 place-items-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
              <LuCircleCheck aria-hidden className="size-6" />
            </span>
            <CardTitle className="mt-2 text-lg">{data.message || "No weak points. Great job!"}</CardTitle>
            <CardDescription className="max-w-md">
              All evaluated topics are at or above 60%. Keep practicing in the chat or labs to stay sharp.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {!loading && items.length > 0 && (
        <ul className="flex flex-col gap-5">
          {items.map((rec) => (
            <li key={rec.topic}>
              <Card className="gap-4 p-6">
                <CardHeader>
                  <CardTitle className="text-lg">{rec.topic}</CardTitle>
                  <CardDescription>Focused tips and an exercise to strengthen this topic.</CardDescription>
                </CardHeader>

                <CardContent className="flex flex-col gap-4">
                  {Array.isArray(rec.advice) && rec.advice.length > 0 && (
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Advice
                      </p>
                      <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed">
                        {rec.advice.map((tip) => (
                          <li key={tip}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {rec.exercise && (
                    <div className="rounded-lg border bg-muted/60 p-4">
                      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-brand">
                        Practice exercise
                      </p>
                      <p className="text-sm leading-relaxed">{rec.exercise}</p>
                    </div>
                  )}

                  {Array.isArray(rec.searchKeywords) && rec.searchKeywords.length > 0 && (
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Search keywords
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {rec.searchKeywords.map((kw) => (
                          <a
                            key={kw}
                            href={`https://www.google.com/search?q=${encodeURIComponent(kw)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border bg-background/70 px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-ring hover:bg-accent"
                          >
                            <LuSearch aria-hidden className="size-3 text-brand" />
                            {kw}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
