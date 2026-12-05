"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuBot, LuMenu, LuSendHorizontal, LuPaperclip, LuX } from "react-icons/lu";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Logo } from "@/components/site/logo";
import { LabsPanel } from "@/components/session/labs-panel";
import { QuizPanel } from "@/components/session/quiz-panel";
import { SessionSidebar } from "@/components/session/session-sidebar";
import { useSessionHydrated } from "@/store/use-session-hydrated";
import { useSessionStore } from "@/store/use-session-store";

const SUGGESTIONS = [
  "Make me a study plan for this week",
  "Explain a topic I find hard",
  "Quiz me on what I learned",
];

// Temporary reply until the AI backend is connected.
function placeholderReply(profile) {
  return `Got it, ${profile.firstName}. I'm not connected to the AI yet, so I can't give you a real answer. Soon I'll help you with ${profile.module} step by step.`;
}

function AssistantAvatar() {
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-brand" aria-hidden>
      <LuBot className="size-4" />
    </span>
  );
}

function Message({ role, text }) {
  if (role === "user") {
    return (
      <li className="flex justify-end">
        <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground">
          <span className="sr-only">You: </span>
          {text}
        </p>
      </li>
    );
  }
  return (
    <li className="flex items-start gap-3">
      <AssistantAvatar />
      <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tl-md border bg-card px-4 py-2.5 text-sm leading-relaxed">
        <span className="sr-only">Supervisor: </span>
        {text}
      </p>
    </li>
  );
}

function TypingIndicator() {
  return (
    <li className="flex items-center gap-3" aria-label="Supervisor is typing">
      <AssistantAvatar />
      <span className="flex gap-1 rounded-2xl border bg-card px-4 py-3.5">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </span>
    </li>
  );
}

export function ChatSession() {
  const router = useRouter();
  const hydrated = useSessionHydrated();
  const profile = useSessionStore((s) => s.profile);
  const clearProfile = useSessionStore((s) => s.clearProfile);

  const [activeTab, setActiveTab] = useState("chat");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [thinking, setThinking] = useState(false);

  const endRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (activeTab === "chat") {
      endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, thinking, activeTab]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  function send(text) {
    const content = text.trim();
    if (!content || thinking) return;
    setMessages((m) => [...m, { id: crypto.randomUUID(), role: "user", text: content }]);
    setDraft("");
    setThinking(true);
    timerRef.current = setTimeout(() => {
      setMessages((m) => [...m, { id: crypto.randomUUID(), role: "assistant", text: placeholderReply(profile) }]);
      setThinking(false);
    }, 800);
  }

  function handleKeyDown(e) {
    // Enter sends, Shift+Enter adds a new line.
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send(draft);
    }
  }

  function terminateSession() {
    clearProfile();
    router.push("/#home");
  }

  // Waiting for the saved session to load.
  if (!hydrated) {
    return <div className="flex-1" aria-busy="true" />;
  }

  // No form filled in yet.
  if (!profile) {
    return (
      <div className="flex flex-1 items-center justify-center px-4">
        <div className="flex max-w-sm flex-col items-center gap-4 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">No session yet</h1>
          <p className="text-muted-foreground">
            Fill in your information first so your supervisor knows what you&apos;re studying.
          </p>
          <Button asChild>
            <Link href="/start">Start a session</Link>
          </Button>
        </div>
      </div>
    );
  }

  const welcome = `Hi ${profile.firstName}, welcome to your study session. I'm your Learnwise supervisor. What would you like to work on in ${profile.module} today?`;

  return (
    <div className="flex min-h-dvh flex-1 flex-col md:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden md:sticky md:top-0 md:flex md:h-dvh md:w-72 md:shrink-0 md:flex-col md:border-r md:bg-card/60 md:p-4">
        <SessionSidebar
          profile={profile}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onTerminate={terminateSession}
        />
      </aside>

      {/* Mobile compact bar to open the sidebar drawer */}
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-background/85 px-4 backdrop-blur md:hidden">
        <Logo />
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open session sidebar">
              <LuMenu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-4">
            <SheetTitle className="sr-only">Session menu</SheetTitle>
            <SheetDescription className="sr-only">
              Student info, chat, quiz, labs, and session controls
            </SheetDescription>
            <SessionSidebar
              profile={profile}
              activeTab={activeTab}
              onSelectTab={setActiveTab}
              onTerminate={terminateSession}
              onNavigate={() => setMobileOpen(false)}
            />
          </SheetContent>
        </Sheet>
      </header>

      {/* Main content area */}
      <main className="flex min-w-0 flex-1 flex-col">
        <h1 className="sr-only">Study session in {profile.module}</h1>

        {activeTab === "chat" && (
          <>
            <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:px-6">
              <ul className="flex flex-col gap-4" aria-live="polite" aria-relevant="additions">
                <Message role="assistant" text={welcome} />
                {messages.map((m) => (
                  <Message key={m.id} role={m.role} text={m.text} />
                ))}
                {thinking && <TypingIndicator />}
              </ul>

              {messages.length === 0 && (
                <div className="mt-6 flex flex-wrap gap-2 pl-11">
                  {SUGGESTIONS.map((s) => (
                    <Button
                      key={s}
                      variant="outline"
                      size="sm"
                      className="h-auto whitespace-normal py-2 text-left"
                      onClick={() => send(s)}
                    >
                      {s}
                    </Button>
                  ))}
                </div>
              )}
              <div ref={endRef} />
            </div>

            <div className="sticky bottom-0 border-t bg-background/90 backdrop-blur">
              {attachment && (
                <div className="mx-auto flex w-full max-w-3xl items-center gap-2 px-4 pt-3 text-xs text-muted-foreground sm:px-6">
                  <LuPaperclip className="size-3.5" />
                  <span className="max-w-[240px] truncate">{attachment.name}</span>
                  <button type="button" onClick={() => setAttachment(null)} aria-label="Remove attachment" className="rounded p-1 hover:bg-accent"><LuX className="size-3.5" /></button>
                </div>
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send(draft);
                }}
                className="mx-auto flex w-full max-w-3xl items-end gap-2 px-4 py-4 sm:px-6"
              >
                <label htmlFor="message" className="sr-only">
                  Message your supervisor
                </label>
                <Textarea
                  id="message"
                  rows={1}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={`Ask anything about ${profile.module}…`}
                  className="max-h-40 resize-none [field-sizing:content]"
                />
                <input type="file" id="chat-upload" className="sr-only" onChange={(e) => setAttachment(e.target.files?.[0] ?? null)} />
                <Button type="button" variant="outline" size="icon" className="size-11 shrink-0" aria-label="Upload a file" title="Upload a file" onClick={() => document.getElementById("chat-upload")?.click()}>
                  <LuPaperclip className="size-5" />
                </Button>
                <Button
                  type="submit"
                  size="icon"
                  className="size-11"
                  disabled={!draft.trim() || thinking}
                  aria-label="Send message"
                >
                  <LuSendHorizontal className="size-5" />
                </Button>
              </form>
            </div>
          </>
        )}

        {activeTab === "quiz" && <QuizPanel moduleName={profile.module} sessionCode={profile.sessionCode} />}

        {activeTab === "labs" && <LabsPanel moduleName={profile.module} studentName={profile.firstName} />}
      </main>
    </div>
  );
}
