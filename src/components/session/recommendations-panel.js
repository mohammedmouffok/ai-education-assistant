"use client";

import { useState } from "react";
import {
  LuCircleAlert,
  LuCircleCheck,
  LuLightbulb,
  LuLoaderCircle,
  LuMessageSquare,
  LuRefreshCw,
  LuSearch,
  LuSparkles,
  LuTarget,
} from "react-icons/lu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { extractApiError, getRecommendations } from "@/lib/api";
import { useSessionStore } from "@/store/use-session-store";

function RecommendationsSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading recommendations">
      {[1, 2].map((n) => (
        <Card key={n} className="gap-3 p-5 sm:p-6">
          <div className="h-5 w-44 animate-pulse rounded bg-muted" />
          <div className="h-4 w-full animate-pulse rounded bg-muted/70" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-muted/70" />
          <div className="mt-2 h-16 w-full animate-pulse rounded-lg bg-muted/60" />
        </Card>
      ))}
    </div>
  );
}

export function RecommendationsPanel({ moduleName, sessionCode, onAskInChat }) {
  const setSessionCode = useSessionStore((s) => s.setSessionCode);
  const data = useSessionStore((s) => s.recommendationsData);
  const setData = useSessionStore((s) => s.setRecommendationsData);

  const [sessionIdInput, setSessionIdInput] = useState(sessionCode || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const activeSessionId = sessionIdInput.trim();

  async function handleFetch(e) {
    e?.preventDefault();
    if (!activeSessionId) {
      setError("Enter an evaluation session ID to fetch recommendations.");
      return;
    }
    setSessionCode(activeSessionId);
    setError(null);
    setLoading(true);

    try {
      const res = await getRecommendations(activeSessionId);
      setData(res);
    } catch (err) {
      setError(extractApiError(err, "Failed to load recommendations."));
    } finally {
      setLoading(false);
    }
  }

  const recommendations = Array.isArray(data?.recommendations) ? data.recommendations : [];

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
          AI-generated advice, practice exercises, and study keywords for any topic below 60% in your evaluation.
        </p>
      </div>

      <Card className="mb-6 gap-4 p-4 sm:p-5">
        <form onSubmit={handleFetch} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex flex-1 flex-col gap-1.5">
            <Label htmlFor="rec-session-id">Evaluation session ID</Label>
            <Input
              id="rec-session-id"
              value={sessionIdInput}
              onChange={(e) => setSessionIdInput(e.target.value)}
              placeholder="Paste your evaluation sessionId"
              className="font-mono"
            />
          </div>
          <Button type="submit" disabled={loading || !activeSessionId} className="sm:h-11">
            {loading ? (
              <>
                <LuLoaderCircle aria-hidden className="size-4 animate-spin" />
                Loading…
              </>
            ) : (
              <>
                <LuSparkles aria-hidden className="size-4" />
                {data ? "Refresh recommendations" : "Get recommendations"}
              </>
            )}
          </Button>
        </form>
        <p className="border-t pt-3 text-xs text-muted-foreground">
          Calls <code className="font-mono text-foreground">POST /api/recommendations</code>
        </p>
      </Card>

      {error && (
        <div
          role="alert"
          className="mb-6 flex flex-wrap items-start justify-between gap-3 rounded-xl border border-red-600/40 bg-red-50 p-4 text-sm text-red-900 dark:border-red-500/40 dark:bg-red-950/30 dark:text-red-200"
        >
          <div className="flex items-start gap-2.5">
            <LuCircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            <p>{error}</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={handleFetch} disabled={loading}>
            <LuRefreshCw aria-hidden className="size-3.5" />
            Retry
          </Button>
        </div>
      )}

      {loading && <RecommendationsSkeleton />}

      {/* No weak points */}
      {!loading && data && recommendations.length === 0 && (
        <Card className="items-center p-8 text-center" aria-live="polite">
          <LuCircleCheck aria-hidden className="size-8 text-emerald-600 dark:text-emerald-400" />
          <CardTitle className="text-xl">{data.message || "No weak points. Great job!"}</CardTitle>
          <CardDescription>
            All your evaluated topics are above 60%. Keep practicing in the chat or labs to stay sharp.
          </CardDescription>
        </Card>
      )}

      {/* Weak topic recommendation cards */}
      {!loading && recommendations.length > 0 && (
        <ul className="flex flex-col gap-5" aria-live="polite">
          {recommendations.map((rec, idx) => (
            <li key={`${rec.topic}-${idx}`}>
              <Card className="gap-4 p-5 sm:p-6">
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <LuTarget aria-hidden className="size-4 text-brand" />
                      {rec.topic}
                    </CardTitle>
                    {onAskInChat && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          onAskInChat(
                            `Help me review "${rec.topic}" and walk me through this exercise: ${rec.exercise}`
                          )
                        }
                      >
                        <LuMessageSquare aria-hidden className="size-3.5" />
                        Practice in chat
                      </Button>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="flex flex-col gap-4">
                  {/* Advice list */}
                  {Array.isArray(rec.advice) && rec.advice.length > 0 && (
                    <div>
                      <p className="mb-2 text-xs font-semibold text-muted-foreground">Study advice</p>
                      <ul className="flex flex-col gap-1.5 text-sm leading-relaxed">
                        {rec.advice.map((tip, tipIdx) => (
                          <li key={tipIdx} className="flex items-start gap-2">
                            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" aria-hidden />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Practice exercise */}
                  {rec.exercise && (
                    <div className="rounded-lg border bg-muted/60 p-4">
                      <p className="mb-1 text-xs font-semibold text-muted-foreground">Practice exercise</p>
                      <p className="text-sm leading-relaxed">{rec.exercise}</p>
                    </div>
                  )}

                  {/* Search keywords */}
                  {Array.isArray(rec.searchKeywords) && rec.searchKeywords.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <LuSearch aria-hidden className="size-3.5 text-muted-foreground" />
                      {rec.searchKeywords.map((kw) => (
                        <Badge key={kw} variant="secondary">
                          {kw}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {/* Initial empty state */}
      {!loading && !data && !error && (
        <Card className="items-center p-8 text-center">
          <LuLightbulb aria-hidden className="size-7 text-brand" />
          <CardTitle className="text-lg">Get tailored study recommendations</CardTitle>
          <CardDescription className="max-w-md">
            Click <strong>Get recommendations</strong> above to fetch study tips, exercises, and keywords based on your evaluation.
          </CardDescription>
        </Card>
      )}
    </div>
  );
}
