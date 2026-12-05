"use client";

import { useRef, useState } from "react";
import {
  LuCircleAlert,
  LuCircleCheck,
  LuCircleHelp,
  LuCircleX,
  LuFileText,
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
import {
  generateQuiz,
  getApiErrorMessage,
  startEvaluation,
  submitEvaluation,
  submitQuiz,
  uploadStudyDocument,
  validateChatFile,
} from "@/lib/api";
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
  const trimmedSessionId = quizSessionId.trim();

  // Phase 1 & 2 state (upload course document & run initial evaluation)
  const [uploadedInfo, setUploadedInfo] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [evalData, setEvalData] = useState(null); // { title, topics, questions }
  const [evalAnswers, setEvalAnswers] = useState({});
  const [evalResult, setEvalResult] = useState(null); // { score, topics, weak, strong, review }
  const [evalBusy, setEvalBusy] = useState(false);

  // Phase 4 state (8-question weak-topic quiz)
  const [answers, setAnswers] = useState({});
  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const fileRef = useRef(null);

  const total = questions.length;
  const answeredCount = Object.keys(answers).length;
  const evalTotal = evalData?.questions?.length ?? 0;
  const evalAnswered = Object.keys(evalAnswers).length;

  async function handleUploadDoc(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const validationErr = validateChatFile(file);
    if (validationErr) {
      setError(validationErr);
      e.target.value = "";
      return;
    }
    setError("");
    setUploading(true);
    try {
      const data = await uploadStudyDocument(file);
      setQuizSessionId(data.sessionId);
      setUploadedInfo({ name: file.name, characters: data.characters });
      setEvalData(null);
      setEvalAnswers({});
      setEvalResult(null);
      setQuestions([]);
      setResult(null);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to upload document."));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function handleStartEvaluation() {
    if (!trimmedSessionId) {
      setError("Upload a document or enter an evaluation session ID first.");
      return;
    }
    setError("");
    setEvalBusy(true);
    try {
      const data = await startEvaluation(trimmedSessionId);
      setEvalData(data);
      setEvalAnswers({});
      setEvalResult(null);
      setQuestions([]);
      setResult(null);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to start evaluation."));
    } finally {
      setEvalBusy(false);
    }
  }

  async function handleSubmitEvaluation(e) {
    e.preventDefault();
    if (!trimmedSessionId || !evalData?.questions?.length || evalAnswered < evalTotal) return;
    const ordered = evalData.questions.map((_, idx) => Number(evalAnswers[idx]));
    setError("");
    setEvalBusy(true);
    try {
      const data = await submitEvaluation(trimmedSessionId, ordered);
      setEvalResult(data);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to submit evaluation."));
    } finally {
      setEvalBusy(false);
    }
  }

  async function handleGenerate() {
    if (!trimmedSessionId) {
      setError("Upload a document or enter your evaluation session ID first.");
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
      setEvalData(null);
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

  const busy = uploading || evalBusy || generating || submitting;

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
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{moduleName} Evaluation &amp; Quiz</h2>
        <p className="text-sm text-muted-foreground">
          Upload a course PDF or text file to run your initial evaluation, then generate targeted 8-question quizzes on your weak topics.
        </p>
      </div>

      {/* Phase 1 (Upload) + Session ID + Phase 2/4 controls */}
      <Card className="mb-6 gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm">
            <LuFileText aria-hidden className="size-4 text-brand" />
            {uploadedInfo ? (
              <span>
                Uploaded <strong>{uploadedInfo.name}</strong> ({uploadedInfo.characters.toLocaleString()} chars)
              </span>
            ) : (
              <span className="text-muted-foreground">Upload a course document (PDF or text, min 100 chars)</span>
            )}
          </div>
          <div>
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,application/pdf,text/*"
              className="sr-only"
              id="quiz-doc-upload"
              onChange={handleUploadDoc}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => fileRef.current?.click()}
            >
              {uploading ? (
                <>
                  <LuLoader aria-hidden className="size-4 animate-spin" />
                  Uploading…
                </>
              ) : (
                "Upload course file"
              )}
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex flex-1 flex-col gap-1.5">
            <Label htmlFor="quiz-session-id">Quiz / Evaluation Session ID</Label>
            <Input
              id="quiz-session-id"
              value={quizSessionId}
              onChange={(e) => setQuizSessionId(e.target.value)}
              placeholder="Upload a file above or paste a sessionId"
              className="font-mono text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleStartEvaluation}
              disabled={busy || !trimmedSessionId}
              className="h-11 shrink-0"
            >
              {evalBusy && !evalData ? (
                <>
                  <LuLoader aria-hidden className="size-4 animate-spin" />
                  Starting…
                </>
              ) : (
                "Start evaluation"
              )}
            </Button>
            <Button
              type="button"
              onClick={handleGenerate}
              disabled={busy || !trimmedSessionId}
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
                  New quiz
                </>
              ) : (
                <>
                  <LuSparkles aria-hidden className="size-4" />
                  Generate quiz
                </>
              )}
            </Button>
          </div>
        </div>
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

      {/* Phase 2: Active Evaluation form */}
      {evalData && !evalResult && (
        <form onSubmit={handleSubmitEvaluation} className="mb-6 flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <Badge variant="outline">Phase 2 · Initial Evaluation</Badge>
            <h3 className="text-xl font-semibold">{evalData.title}</h3>
          </div>

          {evalData.questions.map((q, qIdx) => {
            const chosen = evalAnswers[qIdx];
            return (
              <Card key={`eval-${qIdx}`} className="gap-4 p-5 sm:p-6">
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
                          key={`eval-${qIdx}-${optIdx}`}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          disabled={evalBusy}
                          onClick={() => setEvalAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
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
              {evalAnswered} of {evalTotal} answered
            </p>
            <Button type="submit" size="lg" disabled={evalAnswered < evalTotal || evalBusy}>
              {evalBusy ? (
                <>
                  <LuLoader aria-hidden className="size-4 animate-spin" />
                  Grading…
                </>
              ) : (
                "Submit evaluation"
              )}
            </Button>
          </div>
        </form>
      )}

      {/* Phase 2 Evaluation Results + Review */}
      {evalResult && questions.length === 0 && !result && (
        <Card className="mb-6 gap-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Evaluation complete</p>
              <h3 className="mt-0.5 text-2xl font-semibold tracking-tight">Score: {evalResult.score}</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={handleGenerate} disabled={generating}>
                <LuSparkles aria-hidden className="size-4" />
                Generate targeted quiz
              </Button>
              {onOpenRecommendations && (
                <Button type="button" variant="outline" onClick={onOpenRecommendations}>
                  <LuLightbulb aria-hidden className="size-4" />
                  View recommendations
                </Button>
              )}
            </div>
          </div>

          {Array.isArray(evalResult.review) && evalResult.review.length > 0 && (
            <ul className="flex flex-col gap-3">
              {evalResult.review.map((item, idx) => {
                const ok = item.yourAnswer === item.correctIndex;
                return (
                  <li key={`rev-${idx}`} className="rounded-lg border bg-background/60 p-3.5 text-sm">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium">
                        {idx + 1}. {item.question}
                      </p>
                      {ok ? (
                        <LuCircleCheck aria-label="Correct" className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <LuCircleX aria-label="Incorrect" className="size-4 shrink-0 text-red-600 dark:text-red-400" />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{item.explanation}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      )}

      {/* Phase 4: Quiz Results summary from POST /api/quiz/submit */}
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
      {(generating || (evalBusy && !evalData)) && (
        <div className="flex flex-col gap-4" aria-busy="true" aria-label="Generating questions">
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

      {/* Empty state before evaluation or quiz */}
      {!busy && !evalData && !evalResult && questions.length === 0 && !result && (
        <Card className="items-center py-12 text-center">
          <CardHeader className="items-center">
            <span className="grid size-12 place-items-center rounded-xl bg-secondary text-brand">
              <LuSparkles aria-hidden className="size-6" />
            </span>
            <CardTitle className="mt-2 text-lg">Start with your course file</CardTitle>
            <CardDescription className="max-w-md">
              Upload a PDF or text document above and click <strong>Start evaluation</strong>, or paste an existing evaluation session ID and click <strong>Generate quiz</strong>.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {/* Phase 4: Active quiz form */}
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
