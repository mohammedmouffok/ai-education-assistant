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
  LuRefreshCw,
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
import {
  MAX_CHAT_FILE_BYTES,
  extractApiError,
  getChatHistory,
  sendChatMessage,
} from "@/lib/api";
import { useSessionHydrated } from "@/store/use-session-hydrated";
import { useSessionStore } from "@/store/use-session-store";

const SUGGESTIONS = [
  "Make me a study plan for this week",
  "Explain a topic I find hard",
  "Quiz me on what I learned",
];

function isSupportedChatFile(file) {
  if (!file) return false;
  if (file.type === "application/pdf" || file.type.startsWith("text/")) return true;
  return /\.(pdf|txt|md|csv|json|js|ts|py|html|css|yml|yaml|log)$/i.test(file.name);
}

function AssistantAvatar() {
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-brand" aria-hidden>
      <LuBot className="size-4" />
    </span>
  );
}

function Message({ role, text, attachment }) {
  if (role === "user") {
    return (
      <li className="flex flex-col items-end gap-1">
        {attachment && (
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-0.5 text-xs text-muted-foreground">
            <LuFileText aria-hidden className="size-3.5 text-brand" />
            {attachment}
          </span>
        )}
        {text && (
          <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground">
            <span className="sr-only">You: </span>
            {text}
          </p>
        )}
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
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [draft, setDraft] = useState("");
  const [attachedFile, setAttachedFile] = useState(null);
  const [thinking, setThinking] = useState(false);
  const [chatError, setChatError] = useState(null);
  const [lastFailedPayload, setLastFailedPayload] = useState(null);

  const endRef = useRef(null);
  const fileInputRef = useRef(null);
  const historyLoadedForRef = useRef(null);

  // Restore existing chat history from GET /api/chat/:sessionId/history
  useEffect(() => {
    if (!hydrated || !profile || !chatSessionId) return;
    if (historyLoadedForRef.current === chatSessionId) return;
    historyLoadedForRef.current = chatSessionId;

    let cancelled = false;
    setLoadingHistory(true);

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
        // Backend stores chat sessions in memory; 404 means the server restarted.
        if (err?.response?.status === 404) {
          setChatSessionId(null);
          historyLoadedForRef.current = null;
        }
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
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!isSupportedChatFile(file)) {
      setChatError("Only PDF or text files are supported.");
      return;
    }
    if (file.size === 0) {
      setChatError("File is empty or unreadable.");
      return;
    }
    if (file.size > MAX_CHAT_FILE_BYTES) {
      setChatError("File is larger than the 10 MB limit.");
      return;
    }

    setChatError(null);
    setAttachedFile(file);
  }

  async function send(text, fileOverride) {
    const content = (text ?? "").trim();
    const fileToSend = fileOverride !== undefined ? fileOverride : attachedFile;

    if ((!content && !fileToSend) || thinking) return;

    const userMsgId = crypto.randomUUID();
    setMessages((m) => [
      ...m,
      {
        id: userMsgId,
        role: "user",
        text: content || (fileToSend ? `Uploaded ${fileToSend.name}` : ""),
        attachment: fileToSend?.name,
      },
    ]);
    setDraft("");
    setAttachedFile(null);
    setChatError(null);
    setLastFailedPayload(null);
    setThinking(true);

    try {
      const data = await sendChatMessage({
        message: content,
        sessionId: chatSessionId || undefined,
        document: fileToSend || undefined,
      });

      if (data?.sessionId) {
        historyLoadedForRef.current = data.sessionId;
        setChatSessionId(data.sessionId);
      }
      if (Array.isArray(data?.documents)) {
        setDocuments(data.documents);
      }
      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          text: data?.reply || "No reply returned from the AI assistant.",
        },
      ]);
    } catch (err) {
      // Remove the optimistic message and allow instant retry without losing input
      setMessages((m) => m.filter((msg) => msg.id !== userMsgId));
      setChatError(extractApiError(err, "Could not send your message."));
      setLastFailedPayload({ text: content, file: fileToSend });
      if (content) setDraft(content);
      if (fileToSend) setAttachedFile(fileToSend);
    } finally {
      setThinking(false);
    }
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
    router.push("/");
  }

  function askInChat(promptText) {
    setActiveTab("chat");
    setDraft(promptText);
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
  const canSend = (Boolean(draft.trim()) || Boolean(attachedFile)) && !thinking;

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
            {/* Active uploaded documents bar */}
            {documents.length > 0 && (
              <div className="border-b bg-card/50 px-4 py-2.5 sm:px-6">
                <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-2 text-xs">
                  <span className="font-medium text-muted-foreground">Attached documents:</span>
                  {documents.map((doc) => (
                    <Badge key={doc} variant="secondary" className="gap-1.5">
                      <LuFileText aria-hidden className="size-3 text-brand" />
                      {doc}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:px-6">
              {loadingHistory ? (
                <div className="flex flex-col gap-3" aria-busy="true" aria-label="Loading chat history">
                  <div className="h-16 w-3/4 animate-pulse rounded-2xl bg-muted" />
                  <div className="ml-auto h-12 w-1/2 animate-pulse rounded-2xl bg-muted" />
                </div>
              ) : (
                <>
                  <ul className="flex flex-col gap-4" aria-live="polite" aria-relevant="additions">
                    <Message role="assistant" text={welcome} />
                    {messages.map((m) => (
                      <Message key={m.id} role={m.role} text={m.text} attachment={m.attachment} />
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
                          onClick={() => send(s, null)}
                        >
                          {s}
                        </Button>
                      ))}
                    </div>
                  )}
                </>
              )}
              <div ref={endRef} />
            </div>

            {/* Composer */}
            <div className="sticky bottom-0 border-t bg-background/90 backdrop-blur">
              <div className="mx-auto flex w-full max-w-3xl flex-col gap-2 px-4 py-3 sm:px-6 sm:py-4">
                {chatError && (
                  <div
                    role="alert"
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-600/40 bg-red-50 px-3 py-2 text-xs text-red-900 dark:border-red-500/40 dark:bg-red-950/30 dark:text-red-200"
                  >
                    <span className="flex items-center gap-2">
                      <LuCircleAlert aria-hidden className="size-4 shrink-0" />
                      {chatError}
                    </span>
                    <div className="flex items-center gap-1">
                      {lastFailedPayload && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 px-2 text-xs"
                          onClick={() => send(lastFailedPayload.text, lastFailedPayload.file)}
                        >
                          <LuRefreshCw aria-hidden className="size-3" />
                          Retry
                        </Button>
                      )}
                      <button
                        type="button"
                        onClick={() => setChatError(null)}
                        aria-label="Dismiss error"
                        className="grid size-7 place-items-center rounded hover:bg-black/5 dark:hover:bg-white/10"
                      >
                        <LuX className="size-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {attachedFile && (
                  <div className="flex items-center justify-between gap-2 self-start rounded-lg border bg-card px-3 py-1.5 text-xs">
                    <span className="flex items-center gap-2">
                      <LuFileText aria-hidden className="size-3.5 text-brand" />
                      <span className="max-w-[220px] truncate font-medium">{attachedFile.name}</span>
                      <span className="text-muted-foreground">
                        ({(attachedFile.size / 1024).toFixed(0)} KB)
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setAttachedFile(null)}
                      aria-label="Remove attached file"
                      className="rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                      <LuX className="size-3.5" />
                    </button>
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    send(draft);
                  }}
                  className="flex items-end gap-2"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,application/pdf,text/*"
                    onChange={handleFileChange}
                    className="hidden"
                    aria-hidden="true"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-11"
                    disabled={thinking}
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Attach PDF or text file (max 10 MB)"
                    title="Attach PDF or text file (max 10 MB)"
                  >
                    <LuPaperclip className="size-5" />
                  </Button>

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
                  <Button
                    type="submit"
                    size="icon"
                    className="size-11"
                    disabled={!canSend}
                    aria-label="Send message"
                  >
                    <LuSendHorizontal className="size-5" />
                  </Button>
                </form>
              </div>
            </div>
          </>
        )}

        {activeTab === "quiz" && (
          <QuizPanel
            moduleName={profile.module}
            sessionCode={profile.sessionCode}
            onOpenRecommendations={() => setActiveTab("recommendations")}
          />
        )}

        {activeTab === "recommendations" && (
          <RecommendationsPanel
            moduleName={profile.module}
            sessionCode={profile.sessionCode}
            onAskInChat={askInChat}
          />
        )}

        {activeTab === "labs" && <LabsPanel moduleName={profile.module} studentName={profile.firstName} />}
      </main>
    </div>
  );
}
