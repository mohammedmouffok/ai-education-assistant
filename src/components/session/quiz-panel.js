"use client";

import { useState } from "react";
import {
  LuCircleAlert,
  LuCircleCheck,
  LuCircleHelp,
  LuCircleX,
  LuLightbulb,
  LuLoaderCircle,
  LuRefreshCw,
  LuRotateCcw,
  LuSparkles,
  LuTrendingDown,
  LuTrendingUp,
} from "react-icons/lu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { extractApiError, generateQuiz, submitQuiz } from "@/lib/api";
import { getQuizForModule } from "@/lib/session-content";
import { useSessionStore } from "@/store/use-session-store";
import { cn } from "@/lib/utils";

const OPTION_LETTERS = ["A", "B", "C", "D"];

function QuizSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Generating quiz questions">
      {[1, 2, 3].map((n) => (
        <Card key={n} className="gap-3 p-5 sm:p-6">
          <div className="h-4 w-28 animate-pulse rounded bg-muted" />
          <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
          <div className="mt-2 flex flex-col gap-2">
            {[1, 2, 3, 4].map((o) => (
              <div key={o} className="h-11 w-full animate-pulse rounded-lg bg-muted/70" />
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

export function QuizPanel({ moduleName, sessionCode, onOpenRecommendations }) {
  const localQuiz = getQuizForModule(moduleName);
  const setSessionCode = useSessionStore((s) => s.setSessionCode);
  const savedResult = useSessionStore((s) => s.quizResult);
  const setSavedResult = useSessionStore((s) => s.setQuizResult);

  const [sessionIdInput, setSessionIdInput] = useState(sessionCode || "");
  const [mode, setMode] = useState("api"); // "api" | "offline"

  // Backend AI quiz state
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Offline sample quiz state (opt-in fallback)
  const [offlineAnswers, setOfflineAnswers] = useState({});
  const [offlineSubmitted, setOfflineSubmitted] = useState(false);

  const activeSessionId = sessionIdInput.trim();
  const total = questions.length;
  const answeredCount = Object.keys(answers).length;

  async function handleGenerate(e) {
    e?.preventDefault();
    if (!activeSessionId) {
      setError("Enter an evaluation session ID before generating the quiz.");
      return;
    }
    setSessionCode(activeSessionId);
    setMode("api");
    setError(null);
    setLoading(true);
    setSavedResult(null);
    setAnswers({});

    try {
      const data = await generateQuiz(activeSessionId);
      const list = Array.isArray(data?.questions) ? data.questions : [];
      if (list.length === 0) {
        setError("The server returned an empty quiz. Try generating again.");
      }
      setQuestions(list);
    } catch (err) {
      setError(extractApiError(err, "Failed to generate the quiz."));
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (answeredCount < total || submitting) return;
    setError(null);
    setSubmitting(true);

    const orderedAnswers = questions.map((_, idx) => answers[idx]);
    try {
      const result = await submitQuiz(activeSessionId, orderedAnswers);
      setSavedResult(result);
    } catch (err) {
      setError(extractApiError(err, "Failed to submit your quiz answers."));
    } finally {
      setSubmitting(false);
    }
  }

  // Offline sample quiz helpers
  const offlineTotal = localQuiz.questions.length;
  const offlineAnswered = Object.keys(offlineAnswers).length;
  const offlineScore = localQuiz.questions.reduce(
    (sum, q) => (offlineAnswers[q.id] === q.answer ? sum + 1 : sum),
    0
  );

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">
            <LuCircleHelp aria-hidden className="text-brand" />
            {localQuiz.domain}
          </Badge>
          <Badge variant="secondary" className="font-mono">
            {localQuiz.moduleId}
          </Badge>
        </div>
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{moduleName} Quiz</h2>
        <p className="text-sm text-muted-foreground">
          Generate an 8-question AI quiz focused on your weak topics from the evaluation, then submit to update your progress.
        </p>
      </div>

      {/* Session ID & Generate bar */}
      <Card className="mb-6 gap-4 p-4 sm:p-5">
        <form onSubmit={handleGenerate} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex flex-1 flex-col gap-1.5">
            <Label htmlFor="quiz-session-id">Evaluation session ID</Label>
            <Input
              id="quiz-session-id"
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
                Generating…
              </>
            ) : (
              <>
                <LuSparkles aria-hidden className="size-4" />
                {questions.length > 0 ? "Regenerate quiz" : "Generate AI quiz"}
              </>
            )}
          </Button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
          <span>
            Uses <code className="font-mono text-foreground">POST /api/quiz/generate</code> &amp;{" "}
            <code className="font-mono text-foreground">/api/quiz/submit</code>
          </span>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setMode((m) => (m === "api" ? "offline" : "api"));
            }}
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            {mode === "api" ? "Try offline sample quiz" : "Back to AI quiz"}
          </button>
        </div>
      </Card>

      {/* Error banner */}
      {error && (
        <div
          role="alert"
          className="mb-6 flex flex-wrap items-start justify-between gap-3 rounded-xl border border-red-600/40 bg-red-50 p-4 text-sm text-red-900 dark:border-red-500/40 dark:bg-red-950/30 dark:text-red-200"
        >
          <div className="flex items-start gap-2.5">
            <LuCircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            <p>{error}</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={handleGenerate} disabled={loading}>
            <LuRefreshCw aria-hidden className="size-3.5" />
            Retry
          </Button>
        </div>
      )}

      {/* ---------------- API QUIZ MODE ---------------- */}
      {mode === "api" && (
        <>
          {loading && <QuizSkeleton />}

          {/* Submitted API Quiz Results */}
          {!loading && savedResult && (
            <Card className="mb-6 gap-5 p-5 sm:p-6" aria-live="polite">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Quiz score</p>
                  <p className="text-3xl font-semibold tracking-tight">{savedResult.score}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={handleGenerate}>
                    <LuRotateCcw aria-hidden className="size-4" />
                    New quiz
                  </Button>
                  {onOpenRecommendations && (
                    <Button type="button" size="sm" onClick={onOpenRecommendations}>
                      <LuLightbulb aria-hidden className="size-4" />
                      Get recommendations
                    </Button>
                  )}
                </div>
              </div>

              {/* Topic breakdown */}
              {Array.isArray(savedResult.topics) && savedResult.topics.length > 0 && (
                <div className="flex flex-col gap-3">
                  <h3 className="text-sm font-semibold">Performance by topic</h3>
                  <ul className="flex flex-col gap-2.5">
                    {savedResult.topics.map((t) => {
                      const pct = Math.max(0, Math.min(100, Number(t.percent) || 0));
                      const barColor =
                        pct >= 80
                          ? "bg-emerald-600 dark:bg-emerald-500"
                          : pct < 60
                            ? "bg-red-600 dark:bg-red-500"
                            : "bg-brand";
                      return (
                        <li key={t.topic} className="flex flex-col gap-1">
                          <div className="flex items-center justify-between text-sm">
                            <span>{t.topic}</span>
                            <span className="font-mono text-xs text-muted-foreground">{pct}%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                            <div className={cn("h-full rounded-full transition-all", barColor)} style={{ width: `${pct}%` }} />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* Weak & Strong summaries */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border bg-background/60 p-3.5">
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-400">
                    <LuTrendingDown aria-hidden className="size-4" />
                    Weak topics (&lt; 60%)
                  </p>
                  {savedResult.weak?.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {savedResult.weak.map((topic) => (
                        <Badge key={topic} variant="outline">
                          {topic}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">None — great job!</p>
                  )}
                </div>

                <div className="rounded-lg border bg-background/60 p-3.5">
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    <LuTrendingUp aria-hidden className="size-4" />
                    Strong topics (≥ 80%)
                  </p>
                  {savedResult.strong?.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {savedResult.strong.map((topic) => (
                        <Badge key={topic} variant="secondary">
                          {topic}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">Keep practicing to build strong topics.</p>
                  )}
                </div>
              </div>
            </Card>
          )}

          {/* Active API Quiz Questions */}
          {!loading && !savedResult && questions.length > 0 && (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {questions.map((q, qIdx) => {
                const chosen = answers[qIdx];
                return (
                  <Card key={`${q.topic}-${qIdx}`} className="gap-4 p-5 sm:p-6">
                    <CardHeader>
                      {q.topic && (
                        <Badge variant="outline" className="mb-1">
                          {q.topic}
                        </Badge>
                      )}
                      <CardTitle className="text-base leading-snug">
                        {qIdx + 1}. {q.question}
                      </CardTitle>
                    </CardHeader>

                    <CardContent>
                      <div role="radiogroup" aria-label={q.question} className="flex flex-col gap-2">
                        {(q.options || []).map((opt, optIdx) => {
                          const selected = chosen === optIdx;
                          return (
                            <button
                              key={`${qIdx}-${optIdx}`}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                              className={cn(
                                "flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                selected
                                  ? "border-primary bg-secondary font-medium text-secondary-foreground"
                                  : "bg-background/60 hover:bg-accent"
                              )}
                            >
                              <span className="grid size-6 shrink-0 place-items-center rounded-md border bg-card font-mono text-xs">
                                {OPTION_LETTERS[optIdx] ?? optIdx}
                              </span>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-sm text-muted-foreground">
                  {answeredCount} of {total} answered
                </p>
                <Button type="submit" size="lg" disabled={answeredCount < total || submitting}>
                  {submitting ? (
                    <>
                      <LuLoaderCircle aria-hidden className="size-4 animate-spin" />
                      Submitting…
                    </>
                  ) : (
                    "Submit quiz"
                  )}
                </Button>
              </div>
            </form>
          )}

          {/* Empty state before generation */}
          {!loading && !savedResult && questions.length === 0 && !error && (
            <Card className="items-center p-8 text-center">
              <LuSparkles aria-hidden className="size-7 text-brand" />
              <CardTitle className="text-lg">Ready to generate your AI quiz</CardTitle>
              <CardDescription className="max-w-md">
                Click <strong>Generate AI quiz</strong> above to create 8 targeted questions from your evaluation session.
              </CardDescription>
            </Card>
          )}
        </>
      )}

      {/* ---------------- OFFLINE SAMPLE QUIZ MODE ---------------- */}
      {mode === "offline" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (offlineAnswered < offlineTotal) return;
            setOfflineSubmitted(true);
          }}
          className="flex flex-col gap-5"
        >
          {offlineSubmitted && (
            <div className="flex items-center justify-between gap-3 rounded-xl border bg-card px-5 py-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Sample quiz score</p>
                <p className="text-xl font-semibold">
                  {offlineScore} / {offlineTotal}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setOfflineAnswers({});
                  setOfflineSubmitted(false);
                }}
              >
                <LuRotateCcw aria-hidden className="size-4" />
                Retake
              </Button>
            </div>
          )}

          {localQuiz.questions.map((q, idx) => {
            const chosen = offlineAnswers[q.id];
            const isCorrect = chosen === q.answer;
            return (
              <Card key={q.id} className="gap-4 p-5 sm:p-6">
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <CardTitle className="text-base leading-snug">
                      {idx + 1}. {q.question}
                    </CardTitle>
                    {offlineSubmitted &&
                      (isCorrect ? (
                        <LuCircleCheck aria-label="Correct" className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <LuCircleX aria-label="Incorrect" className="size-5 shrink-0 text-red-600 dark:text-red-400" />
                      ))}
                  </div>
                </CardHeader>

                <CardContent className="flex flex-col gap-2">
                  <div role="radiogroup" aria-label={q.question} className="flex flex-col gap-2">
                    {q.options.map((opt, optIdx) => {
                      const selected = chosen === optIdx;
                      const showRight = offlineSubmitted && optIdx === q.answer;
                      const showWrong = offlineSubmitted && selected && optIdx !== q.answer;

                      return (
                        <button
                          key={opt}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          disabled={offlineSubmitted}
                          onClick={() => setOfflineAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            !offlineSubmitted && selected && "border-primary bg-secondary font-medium text-secondary-foreground",
                            !offlineSubmitted && !selected && "bg-background/60 hover:bg-accent",
                            showRight && "border-emerald-600/60 bg-emerald-50 text-emerald-950 dark:border-emerald-500/50 dark:bg-emerald-950/40 dark:text-emerald-100",
                            showWrong && "border-red-600/60 bg-red-50 text-red-950 dark:border-red-500/50 dark:bg-red-950/40 dark:text-red-100"
                          )}
                        >
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {offlineSubmitted && (
                    <CardDescription className="mt-2 rounded-lg bg-muted p-3 text-xs leading-relaxed">
                      {q.explanation}
                    </CardDescription>
                  )}
                </CardContent>
              </Card>
            );
          })}

          {!offlineSubmitted && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <p className="text-sm text-muted-foreground">
                {offlineAnswered} of {offlineTotal} answered
              </p>
              <Button type="submit" size="lg" disabled={offlineAnswered < offlineTotal}>
                Submit sample quiz
              </Button>
            </div>
          )}
        </form>
      )}
    </div>
  );
}
