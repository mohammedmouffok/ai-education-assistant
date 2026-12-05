"use client";

import { useState } from "react";
import { LuCircleCheck, LuCircleHelp, LuCircleX, LuRotateCcw } from "react-icons/lu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getQuizForModule } from "@/lib/session-content";
import { cn } from "@/lib/utils";

export function QuizPanel({ moduleName, sessionCode }) {
  const quiz = getQuizForModule(moduleName);

  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const total = quiz.questions.length;
  const answeredCount = Object.keys(answers).length;
  const score = quiz.questions.reduce(
    (sum, q) => (answers[q.id] === q.answer ? sum + 1 : sum),
    0
  );

  function selectOption(questionId, optionIndex) {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (answeredCount < total) return;
    setSubmitted(true);
  }

  function handleReset() {
    setAnswers({});
    setSubmitted(false);
  }

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">
              <LuCircleHelp aria-hidden className="text-brand" />
              {quiz.domain}
            </Badge>
            <Badge variant="secondary" className="font-mono">
              {quiz.moduleId}
            </Badge>
            {sessionCode && (
              <Badge variant="outline" className="font-mono">
                Session: {sessionCode}
              </Badge>
            )}
          </div>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {moduleName} Quiz
          </h2>
          <p className="text-sm text-muted-foreground">
            Core concepts and interview-style questions for {moduleName}. Answer all {total} questions and submit to check your score.
          </p>
        </div>

        {submitted && (
          <div className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Your score</p>
              <p className="text-lg font-semibold">
                {score} / {total}
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={handleReset}>
              <LuRotateCcw aria-hidden className="size-4" />
              Retake
            </Button>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {quiz.questions.map((q, idx) => {
          const chosen = answers[q.id];
          const isCorrect = chosen === q.answer;

          return (
            <Card key={q.id} className="gap-4 p-5 sm:p-6">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <CardTitle className="text-base leading-snug">
                    {idx + 1}. {q.question}
                  </CardTitle>
                  {submitted && (
                    isCorrect ? (
                      <LuCircleCheck aria-label="Correct" className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <LuCircleX aria-label="Incorrect" className="size-5 shrink-0 text-red-600 dark:text-red-400" />
                    )
                  )}
                </div>
              </CardHeader>

              <CardContent className="flex flex-col gap-2">
                <div role="radiogroup" aria-label={q.question} className="flex flex-col gap-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = chosen === optIdx;
                    const showRight = submitted && optIdx === q.answer;
                    const showWrong = submitted && selected && optIdx !== q.answer;

                    return (
                      <button
                        key={opt}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        disabled={submitted}
                        onClick={() => selectOption(q.id, optIdx)}
                        className={cn(
                          "flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          !submitted && selected && "border-primary bg-secondary font-medium text-secondary-foreground",
                          !submitted && !selected && "bg-background/60 hover:bg-accent",
                          showRight && "border-emerald-600/60 bg-emerald-50 text-emerald-950 dark:border-emerald-500/50 dark:bg-emerald-950/40 dark:text-emerald-100",
                          showWrong && "border-red-600/60 bg-red-50 text-red-950 dark:border-red-500/50 dark:bg-red-950/40 dark:text-red-100"
                        )}
                      >
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <CardDescription className="mt-2 rounded-lg bg-muted p-3 text-xs leading-relaxed">
                    {q.explanation}
                  </CardDescription>
                )}
              </CardContent>
            </Card>
          );
        })}

        {!submitted && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <p className="text-sm text-muted-foreground">
              {answeredCount} of {total} answered
            </p>
            <Button type="submit" size="lg" disabled={answeredCount < total}>
              Submit quiz
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}
