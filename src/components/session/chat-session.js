"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LuBot,
  LuCircleAlert,
  LuFileText,
  LuMenu,
  LuPaperclip,
  LuSendHorizontal,
  LuX,
} from "react-icons/lu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Logo } from "@/components/site/logo";
import { LabsPanel } from "@/components/session/labs-panel";
import { QuizPanel } from "@/components/session/quiz-panel";
import { RecommendationsPanel } from "@/components/session/recommendations-panel";
import { SessionSidebar } from "@/components/session/session-sidebar";
import { getApiErrorMessage, getChatHistory, sendChatMessage, validateChatFile } from "@/lib/api";
import { useSessionHydrated } from "@/store/use-session-hydrated";
import { useSessionStore } from "@/store/use-session-store";

const SUGGESTIONS = [
  "Make me a study plan for this week",
  "Explain a topic I find hard",
  "Quiz me on what I learned",
];

function AssistantAvatar() {
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-brand" aria-hidden>
      <LuBot className="size-4" />
    </span>
  );
}

function Message({ role, text, fileName }) {
  if (role === "user") {
    return (
      <li className="flex justify-end">
        <div className="flex max-w-[85%] flex-col items-end gap-1.5 rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground">
          <span className="sr-only">You: </span>
          {fileName && (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-primary-foreground/15 px-2 py-0.5 text-xs">
              <LuFileText aria-hidden className="size-3.5 shrink-0" />
              <span className="max-w-[220px] truncate">{fileName}</span>
            </span>
          )}
          {text && <p className="whitespace-pre-wrap">{text}</p>}
        </div>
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
  const chatSessionId = useSessionStore((s) => s.chatSessionId);
  const setChatSessionId = useSessionStore((s) => s.setChatSessionId);
  const clearProfile = useSessionStore((s) => s.clearProfile);

  const [activeTab, setActiveTab] = useState("chat");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [draft, setDraft] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [thinking, setThinking] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [chatError, setChatError] = useState("");

  const endRef = useRef(null);
  const fileInputRef = useRef(null);
  const loadedHistoryForRef = useRef(null);

  // Restore chat history from GET /api/chat/:sessionId/history if we have a chatSessionId
  useEffect(() => {
    if (!hydrated || !profile || !chatSessionId) return;
    if (loadedHistoryForRef.current === chatSessionId) return;
    loadedHistoryForRef.current = chatSessionId;

    let cancelled = false;
    setLoadingHistory(true);
    setChatError("");

    getChatHistory(chatSessionId)
      .then((data) => {
        if (cancelled) return;
        const restored = Array.isArray(data?.messages)
          ? data.messages.map((m, idx) => ({
              id: `hist-${idx}-${m.role}`,
              role: m.role,
              text: m.text,
            }))
          : [];
        setMessages(restored);
        setDocuments(Array.isArray(data?.documents) ? data.documents : []);
      })
      .catch((err) => {
        if (cancelled) return;
        // Backend stores chat sessions in memory — a 404 means the server restarted or expired it.
        if (err?.response?.status === 404) {
          setChatSessionId(null);
          loadedHistoryForRef.current = null;
          setMessages([]);
          setDocuments([]);
          return;
        }
        setChatError(getApiErrorMessage(err, "Could not load previous chat history."));
      })
      .finally(() => {
        if (!cancelled) setLoadingHistory(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hydrated, profile, chatSessionId, setChatSessionId]);

  useEffect(() => {
    if (activeTab === "chat") {
      endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, thinking, activeTab]);

  function handleFileChange(e) {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;
    const validationErr = validateChatFile(file);
    if (validationErr) {
      setChatError(validationErr);
      e.target.value = "";
      return;
    }
    setChatError("");
    setAttachment(file);
  }

  function clearAttachment() {
    setAttachment(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function send(textOverride) {
    const rawText = typeof textOverride === "string" ? textOverride : draft;
    const content = rawText.trim();
    const fileToSend = typeof textOverride === "string" ? null : attachment;

    if ((!content && !fileToSend) || thinking) return;

    if (fileToSend) {
      const validationErr = validateChatFile(fileToSend);
      if (validationErr) {
        setChatError(validationErr);
        return;
      }
    }

    const userMsgId = crypto.randomUUID();
    setChatError("");
    setMessages((m) => [
      ...m,
      { id: userMsgId, role: "user", text: content, fileName: fileToSend?.name || null },
    ]);
    setDraft("");
    clearAttachment();
    setThinking(true);

    try {
      const data = await sendChatMessage({
        message: content,
        sessionId: chatSessionId,
        document: fileToSend,
      });

      if (data?.sessionId) {
        loadedHistoryForRef.current = data.sessionId;
        setChatSessionId(data.sessionId);
      }
      if (Array.isArray(data?.documents)) {
        setDocuments(data.documents);
      }
      setMessages((m) => [
        ...m,
        { id: crypto.randomUUID(), role: "assistant", text: data?.reply || "" },
      ]);
    } catch (err) {
      // Remove the optimistic user turn and restore draft/file so the student can retry cleanly
      setMessages((m) => m.filter((item) => item.id !== userMsgId));
      setDraft(content);
      if (fileToSend) setAttachment(fileToSend);
      setChatError(getApiErrorMessage(err, "Failed to send message."));
    } finally {
      setThinking(false);
    }
  }

  function handleKeyDown(e) {
    // Enter sends, Shift+Enter adds a new line.
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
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
              Student info, chat, quiz, recommendations, labs, and session controls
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
            {/* Uploaded documents bar for current chat session */}
            {documents.length > 0 && (
              <div className="border-b bg-card/50 px-4 py-2.5 sm:px-6">
                <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center gap-2 text-xs">
                  <span className="font-medium text-muted-foreground">Attached documents:</span>
                  {documents.map((doc) => (
                    <Badge key={doc} variant="secondary" className="gap-1.5">
                      <LuFileText aria-hidden className="size-3 text-brand" />
                      <span className="max-w-[200px] truncate">{doc}</span>
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:px-6">
              {loadingHistory ? (
                <div className="flex flex-col gap-3" aria-busy="true" aria-label="Loading chat history">
                  <div className="h-12 w-3/4 animate-pulse rounded-2xl bg-muted" />
                  <div className="ml-auto h-10 w-1/2 animate-pulse rounded-2xl bg-muted/80" />
                </div>
              ) : (
                <ul className="flex flex-col gap-4" aria-live="polite" aria-relevant="additions">
                  <Message role="assistant" text={welcome} />
                  {messages.map((m) => (
                    <Message key={m.id} role={m.role} text={m.text} fileName={m.fileName} />
                  ))}
                  {thinking && <TypingIndicator />}
                </ul>
              )}

              {!loadingHistory && messages.length === 0 && (
                <div className="mt-6 flex flex-wrap gap-2 pl-11">
                  {SUGGESTIONS.map((s) => (
                    <Button
                      key={s}
                      variant="outline"
                      size="sm"
                      className="h-auto whitespace-normal py-2 text-left"
                      onClick={() => send(s)}
                      disabled={thinking}
                    >
                      {s}
                    </Button>
                  ))}
                </div>
              )}
              <div ref={endRef} />
            </div>

            <div className="sticky bottom-0 border-t bg-background/90 backdrop-blur">
              {chatError && (
                <div className="mx-auto w-full max-w-3xl px-4 pt-3 sm:px-6">
                  <div
                    role="alert"
                    className="flex items-center justify-between gap-2 rounded-lg border border-red-600/40 bg-red-50 px-3 py-2 text-xs text-red-900 dark:border-red-500/40 dark:bg-red-950/40 dark:text-red-200"
                  >
                    <span className="flex items-center gap-2">
                      <LuCircleAlert aria-hidden className="size-4 shrink-0" />
                      {chatError}
                    </span>
                    <button
                      type="button"
                      onClick={() => setChatError("")}
                      aria-label="Dismiss error"
                      className="rounded p-0.5 hover:bg-black/10 dark:hover:bg-white/10"
                    >
                      <LuX className="size-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {attachment && (
                <div className="mx-auto flex w-full max-w-3xl items-center gap-2 px-4 pt-3 text-xs text-muted-foreground sm:px-6">
                  <LuPaperclip aria-hidden className="size-3.5" />
                  <span className="max-w-[240px] truncate">{attachment.name}</span>
                  <button
                    type="button"
                    onClick={clearAttachment}
                    aria-label="Remove attachment"
                    className="rounded p-1 hover:bg-accent"
                  >
                    <LuX className="size-3.5" />
                  </button>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send();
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
                  placeholder={`Ask anything about ${profile.module} or attach a PDF/text file…`}
                  className="max-h-40 resize-none [field-sizing:content]"
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  id="chat-upload"
                  accept=".pdf,application/pdf,text/*"
                  className="sr-only"
                  onChange={handleFileChange}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-11 shrink-0"
                  aria-label="Attach PDF or text file"
                  title="Attach PDF or text file (max 10 MB)"
                  disabled={thinking}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <LuPaperclip className="size-5" />
                </Button>
                <Button
                  type="submit"
                  size="icon"
                  className="size-11 shrink-0"
                  disabled={(!draft.trim() && !attachment) || thinking}
                  aria-label="Send message"
                >
                  <LuSendHorizontal className="size-5" />
                </Button>
              </form>
            </div>
          </>
        )}

        {activeTab === "quiz" && (
          <QuizPanel
            moduleName={profile.module}
            onOpenRecommendations={() => setActiveTab("recommendations")}
          />
        )}

        {activeTab === "recommendations" && <RecommendationsPanel moduleName={profile.module} />}

        {activeTab === "labs" && <LabsPanel moduleName={profile.module} studentName={profile.firstName} />}
      </main>
    </div>
  );
}
