import { ChatSession } from "@/components/session/chat-session";

export const metadata = {
  title: "Study session — Learnwise",
  description: "Chat with your AI study supervisor.",
};

export default function SessionPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <ChatSession />
    </div>
  );
}
