"use client";

import { useEffect, useRef, useState } from "react";
import {
  LuCheck,
  LuCircleCheck,
  LuCpu,
  LuExternalLink,
  LuRotateCcw,
  LuTerminal,
  LuTrash2,
} from "react-icons/lu";
import { Button } from "@/components/ui/button";
import { EXTERNAL_LABS_BY_MODULE } from "@/lib/external-labs";
import {
  createVmState,
  executeVmCommand,
  getAutocomplete,
  getModuleVmConfig,
  getPromptLabel,
} from "@/lib/lab-vm";
import { cn } from "@/lib/utils";

function makeBootEntries(vm, specs) {
  return [
    {
      id: "boot-1",
      type: "system",
      text: `Learnwise Virtual Machine — ${specs}`,
    },
    {
      id: "boot-2",
      type: "system",
      text: `Logged in as ${vm.user}@${vm.host}. Type 'help' or follow the lab steps below.`,
    },
  ];
}

function renderStepText(text) {
  return text.split(/(`[^`]+`)/g).map((part, idx) =>
    part.startsWith("`") && part.endsWith("`") ? (
      <code key={idx} className="rounded bg-muted px-1 py-0.5 font-mono text-xs text-foreground">
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    )
  );
}

export function LabsPanel({ moduleName, studentName }) {
  const config = getModuleVmConfig(moduleName);
  const externalLabs = EXTERNAL_LABS_BY_MODULE[moduleName] ?? [];

  const [activeLabId, setActiveLabId] = useState(config.labs[0]?.id ?? "");
  const [vm, setVm] = useState(() => createVmState(moduleName, studentName));
  const [entries, setEntries] = useState(() => makeBootEntries(createVmState(moduleName, studentName), config.specs));
  const [command, setCommand] = useState("");
  const [historyIndex, setHistoryIndex] = useState(-1);

  const inputRef = useRef(null);
  const endRef = useRef(null);

  const activeLab = config.labs.find((l) => l.id === activeLabId) ?? config.labs[0];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [entries]);

  function runCommand(raw) {
    const prompt = getPromptLabel(vm);
    const trimmed = raw.trim();
    const res = executeVmCommand(vm, trimmed);
    setVm(res.vm);
    setCommand("");
    setHistoryIndex(-1);

    if (res.clear) {
      setEntries([]);
      return;
    }

    const nextEntries = [
      { id: crypto.randomUUID(), type: "cmd", prompt, text: trimmed },
    ];
    if (res.output) {
      nextEntries.push({
        id: crypto.randomUUID(),
        type: "out",
        tone: res.tone,
        text: res.output,
      });
    }
    setEntries((prev) => [...prev, ...nextEntries]);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      runCommand(command);
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      setCommand((curr) => getAutocomplete(vm, curr));
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      setEntries([]);
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === "c") {
      e.preventDefault();
      const prompt = getPromptLabel(vm);
      setEntries((prev) => [
        ...prev,
        { id: crypto.randomUUID(), type: "cmd", prompt, text: `${command}^C` },
      ]);
      setCommand("");
      setHistoryIndex(-1);
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (vm.history.length === 0) return;
      const nextIdx = historyIndex === -1 ? vm.history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setCommand(vm.history[nextIdx]);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex === -1) return;
      if (historyIndex >= vm.history.length - 1) {
        setHistoryIndex(-1);
        setCommand("");
      } else {
        const nextIdx = historyIndex + 1;
        setHistoryIndex(nextIdx);
        setCommand(vm.history[nextIdx]);
      }
    }
  }

  function resetVm() {
    const fresh = createVmState(moduleName, studentName);
    setVm(fresh);
    setEntries(makeBootEntries(fresh, config.specs));
    setCommand("");
    setHistoryIndex(-1);
    inputRef.current?.focus();
  }

  function isStepDone(step) {
    return vm.history.some((cmd) => step.match(cmd));
  }

  function isLabComplete(lab) {
    return lab.steps.every((step) => isStepDone(step));
  }

  const prompt = getPromptLabel(vm);
  const completedSteps = activeLab ? activeLab.steps.filter(isStepDone).length : 0;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      {/* Compact lab header + lab switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            {activeLab ? activeLab.title : `${moduleName} Lab`}
          </h2>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <LuCpu aria-hidden className="size-3.5 text-brand" />
            {config.specs}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {config.labs.map((lab, idx) => {
            const active = lab.id === activeLab?.id;
            const done = isLabComplete(lab);
            return (
              <button
                key={lab.id}
                type="button"
                onClick={() => {
                  setActiveLabId(lab.id);
                  inputRef.current?.focus();
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                {done && <LuCheck aria-hidden className="size-3.5" />}
                Lab {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Virtual Machine Terminal */}
      <section
        aria-label="Interactive lab terminal"
        className="overflow-hidden rounded-xl border border-[#342d24] bg-[#16130f] text-[#f3ede3] shadow-sm"
      >
        {/* Terminal chrome */}
        <div className="flex items-center justify-between gap-2 border-b border-[#2c261e] bg-[#1d1914] px-3 py-2.5 sm:px-4">
          <div className="flex min-w-0 items-center gap-2 text-xs">
            <span className="size-2 shrink-0 rounded-full bg-emerald-400" aria-hidden />
            <LuTerminal aria-hidden className="size-3.5 shrink-0 text-[#d8bc8e]" />
            <span className="truncate font-mono text-[#e3cda6]">{prompt.replace(/\$$/, "")}</span>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setEntries([]);
                inputRef.current?.focus();
              }}
              className="h-7 px-2 text-xs text-[#ada290] hover:bg-[#2c261e] hover:text-[#f3ede3]"
            >
              <LuTrash2 aria-hidden className="size-3.5" />
              Clear
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetVm}
              className="h-7 px-2 text-xs text-[#ada290] hover:bg-[#2c261e] hover:text-[#f3ede3]"
            >
              <LuRotateCcw aria-hidden className="size-3.5" />
              Reset VM
            </Button>
          </div>
        </div>

        {/* Terminal viewport */}
        <div
          onClick={() => inputRef.current?.focus()}
          className="h-[360px] cursor-text overflow-y-auto p-4 font-mono text-[13px] leading-relaxed sm:h-[400px]"
        >
          {entries.map((entry) => {
            if (entry.type === "system") {
              return (
                <p key={entry.id} className="text-[#ada290]">
                  {entry.text}
                </p>
              );
            }
            if (entry.type === "cmd") {
              return (
                <div key={entry.id} className="mt-2 flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                  <span className="shrink-0 text-[#d8bc8e]">{entry.prompt}</span>
                  <span className="break-words text-[#faf6ef]">{entry.text}</span>
                </div>
              );
            }
            return (
              <pre
                key={entry.id}
                className={cn(
                  "mt-1 whitespace-pre-wrap break-words font-mono text-[13px]",
                  entry.tone === "error" && "text-red-400",
                  entry.tone === "success" && "text-emerald-400",
                  entry.tone === "info" && "text-[#e3cda6]",
                  (!entry.tone || entry.tone === "normal") && "text-[#e5ded2]"
                )}
              >
                {entry.text}
              </pre>
            );
          })}

          {/* Active prompt line */}
          <div className="mt-2 flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
            <label htmlFor="vm-command-input" className="shrink-0 text-[#d8bc8e]">
              {prompt}
            </label>
            <input
              ref={inputRef}
              id="vm-command-input"
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              onKeyDown={handleKeyDown}
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Type a command (try 'help')…"
              className="w-full bg-transparent text-[#faf6ef] outline-none placeholder:text-[#6b6152]"
            />
          </div>
          <div ref={endRef} />
        </div>
      </section>

      {/* Active lab checklist (auto-tracks terminal commands) */}
      {activeLab && (
        <section aria-label="Lab steps" className="rounded-xl border bg-card p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">Lab steps</h3>
            <span className="text-xs text-muted-foreground">
              {completedSteps} / {activeLab.steps.length} done
            </span>
          </div>
          <ol className="flex flex-col gap-2.5">
            {activeLab.steps.map((step, i) => {
              const done = isStepDone(step);
              return (
                <li key={step.text} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div className="flex items-start gap-2.5">
                    {done ? (
                      <LuCircleCheck aria-label="Completed" className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border text-[10px] font-medium text-muted-foreground">
                        {i + 1}
                      </span>
                    )}
                    <span className={done ? "text-muted-foreground line-through" : ""}>{renderStepText(step.text)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCommand(step.hint);
                      inputRef.current?.focus();
                    }}
                    title="Fill command in terminal"
                    className="rounded-md border bg-muted/60 px-2 py-0.5 font-mono text-xs text-muted-foreground transition-colors hover:border-ring hover:text-foreground"
                  >
                    {step.hint}
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {/* Links to other external labs at the bottom of the page */}
      {externalLabs.length > 0 && (
        <section aria-labelledby="other-labs-heading" className="mt-auto border-t pt-6">
          <h3 id="other-labs-heading" className="mb-3 text-sm font-semibold text-muted-foreground">
            Other {moduleName} labs
          </h3>
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {externalLabs.map((resource) => (
              <li key={resource.title}>
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-3 rounded-lg border bg-card px-4 py-3 text-sm transition-colors hover:border-ring/70 hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{resource.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{resource.provider}</p>
                  </div>
                  <LuExternalLink aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
