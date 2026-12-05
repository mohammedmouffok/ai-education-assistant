"use client";

import { useState } from "react";
import {
  LuCircleAlert,
  LuCircleHelp,
  LuLightbulb,
  LuLoader,
  LuRefreshCw,
  LuSparkles,
  LuTrendingDown,
  LuTrendingUp,
} from "react-icons/lu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { generateQuiz, getApiErrorMessage, submitQuiz } from "@/lib/api";
import { getQuizForModule } from "@/lib/session-content";
import { useSessionStore } from "@/store/use-session-store";
import { cn } from "@/lib/utils";

const OPTION_LETTERS = ["A", "B", "C", "D"];

export function QuizPanel({ moduleName, onOpenRecommendations }) {
  const moduleMeta = getQuizForModule(moduleName);

  const profile = useSessionStore((s) => s.profile);
  const storedQuizSessionId = useSessionStore((s) => s.quizSessionId);
  const setQuizSessionId = useSessionStore((s) => s.setQuizSessionId);
  const questions = useSessionStore((s) => s.quizQuestions) ?? [];
  const setQuestions = useSessionStore((s) => s.setQuizQuestions);
  const result = useSessionStore((s) => s.quizResult) ?? null;
  const setResult = useSessionStore((s) => s.setQuizResult);

  const quizSessionId = storedQuizSessionId ?? profile?.sessionCode ?? "";

  const [answers, setAnswers] = useState({});
  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const trimmedSessionId = quizSessionId.trim();
  const total = questions.length;
  const answeredCount = Object.keys(answers).length;

  async function handleGenerate() {
    if (!trimmedSessionId) {
      setError("Enter your evaluation session ID first.");
      return;
    }
    setError("");
    setGenerating(true);
    try {
      const data = await generateQuiz(trimmedSessionId);
      const list = Array.isArray(data?.questions) ? data.questions : [];
      if (list.length === 0) {
        setError("The server returned no quiz questions. Try generating again.");
        return;
      }
      setQuestions(list);
      setResult(null);
      setAnswers({});
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to generate quiz."));
    } finally {
      setGenerating(false);
    }
  }

  function selectOption(qIndex, optionIndex) {
    if (submitting || result) return;
    setAnswers((prev) => ({ ...prev, [qIndex]: optionIndex }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!trimmedSessionId) {
      setError("Enter your evaluation session ID first.");
      return;
    }
    if (answeredCount < total || total === 0) return;

    // Build ordered array of chosen option indices (0-3)
    const orderedAnswers = questions.map((_, idx) => Number(answers[idx]));

    setError("");
    setSubmitting(true);
    try {
      const data = await submitQuiz(trimmedSessionId, orderedAnswers);
      setResult(data);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to submit quiz."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">
            <LuCircleHelp aria-hidden className="text-brand" />
            {moduleMeta.domain}
          </Badge>
          <Badge variant="secondary" className="font-mono">
            {moduleMeta.moduleId}
          </Badge>
        </div>
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{moduleName} Quiz</h2>
        <p className="text-sm text-muted-foreground">
          Generate 8 AI questions focused on your weak topics, submit your answers, and update your study progress.
        </p>
      </div>

      {/* Evaluation / Quiz session ID control (separate from chat sessionId) */}
      <Card className="mb-6 gap-4 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex flex-1 flex-col gap-1.5">
            <Label htmlFor="quiz-session-id">Quiz / Evaluation Session ID</Label>
            <Input
              id="quiz-session-id"
              value={quizSessionId}
              onChange={(e) => setQuizSessionId(e.target.value)}
              placeholder="Paste your evaluation sessionId"
              className="font-mono text-sm"
            />
          </div>
          <Button
            type="button"
            onClick={handleGenerate}
            disabled={generating || submitting || !trimmedSessionId}
            className="h-11 shrink-0"
          >
            {generating ? (
              <>
                <LuLoader aria-hidden className="size-4 animate-spin" />
                Generating…
              </>
            ) : questions.length > 0 ? (
              <>
                <LuRefreshCw aria-hidden className="size-4" />
                Generate new quiz
              </>
            ) : (
              <>
                <LuSparkles aria-hidden className="size-4" />
                Generate quiz
              </>
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Uses your evaluation session ID (separate from the chat session). Requires completing the evaluation first.
        </p>
      </Card>

      {/* Error banner */}
      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-600/40 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-500/40 dark:bg-red-950/40 dark:text-red-200"
        >
          <LuCircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Results summary from POST /api/quiz/submit */}
      {result && (
        <Card className="mb-6 gap-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Quiz submitted</p>
              <h3 className="mt-0.5 text-2xl font-semibold tracking-tight">Score: {result.score}</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Your session&apos;s weak-topic list has been updated.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {onOpenRecommendations && (
                <Button type="button" onClick={onOpenRecommendations}>
                  <LuLightbulb aria-hidden className="size-4" />
                  View recommendations
                </Button>
              )}
              <Button type="button" variant="outline" onClick={handleGenerate} disabled={generating}>
                <LuRefreshCw aria-hidden className="size-4" />
                New quiz
              </Button>
            </div>
          </div>

          {Array.isArray(result.topics) && result.topics.length > 0 && (
            <div className="flex flex-col gap-3">
              <p className="text-sm font-medium">Topic breakdown</p>
              <ul className="flex flex-col gap-2.5">
                {result.topics.map((t) => {
                  const pct = Math.max(0, Math.min(100, Number(t.percent) || 0));
                  return (
                    <li key={t.topic} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-sm">
                        <span>{t.topic}</span>
                        <span className="font-mono text-xs text-muted-foreground">{pct}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            pct >= 80
                              ? "bg-emerald-600 dark:bg-emerald-400"
                              : pct < 60
                                ? "bg-red-600 dark:bg-red-400"
                                : "bg-brand"
                          )}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border bg-background/60 p-3.5">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-400">
                <LuTrendingDown aria-hidden className="size-3.5" />
                Weak topics (&lt; 60%)
              </p>
              {result.weak?.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {result.weak.map((topic) => (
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
                <LuTrendingUp aria-hidden className="size-3.5" />
                Strong topics (&ge; 80%)
              </p>
              {result.strong?.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {result.strong.map((topic) => (
                    <Badge key={topic} variant="secondary">
                      {topic}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">Keep practicing to reach 80%+.</p>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Loading skeleton while AI generates questions */}
      {generating && (
        <div className="flex flex-col gap-4" aria-busy="true" aria-label="Generating quiz questions">
          {[1, 2, 3].map((n) => (
            <Card key={n} className="gap-3 p-6">
              <div className="h-4 w-28 animate-pulse rounded bg-muted" />
              <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
              <div className="mt-2 flex flex-col gap-2">
                <div className="h-10 w-full animate-pulse rounded-lg bg-muted/70" />
                <div className="h-10 w-full animate-pulse rounded-lg bg-muted/70" />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Empty state before quiz is generated */}
      {!generating && questions.length === 0 && !result && (
        <Card className="items-center py-12 text-center">
          <CardHeader className="items-center">
            <span className="grid size-12 place-items-center rounded-xl bg-secondary text-brand">
              <LuSparkles aria-hidden className="size-6" />
            </span>
            <CardTitle className="mt-2 text-lg">Ready for your quiz</CardTitle>
            <CardDescription className="max-w-md">
              Click <strong>Generate quiz</strong> above to create 8 targeted questions from your backend session.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {/* Active quiz form */}
      {!generating && questions.length > 0 && !result && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {questions.map((q, qIdx) => {
            const chosen = answers[qIdx];

            return (
              <Card key={`${qIdx}-${q.question}`} className="gap-4 p-5 sm:p-6">
                <CardHeader>
                  {q.topic && (
                    <Badge variant="secondary" className="mb-1 text-[11px]">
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
                          disabled={submitting}
                          onClick={() => selectOption(qIdx, optIdx)}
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
                  <LuLoader aria-hidden className="size-4 animate-spin" />
                  Submitting…
                </>
              ) : (
                "Submit quiz"
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
