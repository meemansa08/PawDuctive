import React from "react";
import { Send } from "lucide-react";
import { apiJson } from "../lib/api";
import { smartPetReply } from "../lib/smartChatReply";
import type { PetType } from "../state/AuthContext";
import { useAuth } from "../state/AuthContext";

type Msg = { id: string; role: "pet" | "user"; text: string; tone?: "pink" | "white" };

function storageKey(userId: string) {
  return `pawductive-chat-v1-${userId}`;
}

function parseStoredMessages(raw: string): Msg[] | null {
  try {
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) return null;
    const out: Msg[] = [];
    for (const item of data) {
      if (!item || typeof item !== "object") continue;
      const o = item as Record<string, unknown>;
      if (o.role !== "user" && o.role !== "pet") continue;
      if (typeof o.text !== "string" || typeof o.id !== "string") continue;
      const tone = o.tone === "pink" || o.tone === "white" ? o.tone : o.role === "user" ? "pink" : "white";
      out.push({ id: o.id, role: o.role as "user" | "pet", text: o.text, tone });
    }
    return out.length ? out : null;
  } catch {
    return null;
  }
}

function createWelcome(petName: string, petType: PetType): Msg {
  const bits: Record<PetType, { cry: string; emoji: string }> = {
    pup: { cry: "Woof woof", emoji: "🐾" },
    cat: { cry: "Mrrrow", emoji: "🐱" },
    bunny: { cry: "Hop hop", emoji: "🐰" },
  };
  const { cry, emoji } = bits[petType];
  return {
    id: crypto.randomUUID(),
    role: "pet",
    tone: "white",
    text: `${cry}! I'm ${petName}! ${emoji} How can I help you today? Tell me what's on your mind — I'm here to cheer you on.`,
  };
}

function toApiMessages(msgs: Msg[]): { role: "user" | "assistant"; content: string }[] {
  return msgs.map((m) => ({
    role: m.role === "user" ? "user" : "assistant",
    content: m.text,
  }));
}

export default function ChatPage() {
  const { user } = useAuth();
  const petName = user?.pet?.name ?? "Buddy";
  const petType = user?.pet?.type ?? "pup";
  const userId = user?.id ?? "anon";

  const [messages, setMessages] = React.useState<Msg[]>([]);
  const [text, setText] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const key = storageKey(userId);
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = parseStoredMessages(raw);
      if (parsed?.length) {
        setMessages(parsed);
        return;
      }
    }
    setMessages([createWelcome(petName, petType)]);
  }, [userId, petName, petType]);

  React.useEffect(() => {
    if (messages.length === 0) return;
    localStorage.setItem(storageKey(userId), JSON.stringify(messages));
  }, [messages, userId]);

  const sendMessage = React.useCallback(
    async (raw: string) => {
      const value = raw.trim();
      if (!value || sending || !user) return;

      setError(null);
      const userMsg: Msg = {
        id: crypto.randomUUID(),
        role: "user",
        text: value,
        tone: "pink",
      };
      const thread = [...messages, userMsg];
      setMessages(thread);
      setText("");
      setSending(true);

      try {
        const { reply } = await apiJson<{ reply: string }>("/api/chat/respond", {
          method: "POST",
          body: JSON.stringify({ messages: toApiMessages(thread) }),
        });
        setMessages((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "pet",
            text: reply,
            tone: "white",
          },
        ]);
      } catch {
        const reply = smartPetReply(value, petName, petType);
        setError(null);
        setMessages((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "pet",
            text: reply,
            tone: "white",
          },
        ]);
      } finally {
        setSending(false);
      }
    },
    [messages, sending, user, petName, petType],
  );

  if (!user) {
    return (
      <div className="p-4 text-center text-lg font-bold text-navyText">
        Sign in to chat with your pet.
      </div>
    );
  }

  return (
    <div className="p-4 space-y-3">
      <div className="paw-card bg-white p-4">
        <div className="flex items-center gap-3">
          <div className="h-14 w-14 overflow-hidden rounded-full border-[5px] border-navyText bg-babyBlue">
            <img
              src="https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=200&q=80"
              alt={petName}
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <p className="text-[32px] font-extrabold text-navyText leading-none">{petName}</p>
            <p className="text-base font-bold text-teal-600">
              • {sending ? "typing something sweet…" : "online & cuddly"}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {messages.map((item) => (
          <div key={item.id} className={`flex ${item.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`paw-card max-w-[88%] px-4 py-3.5 text-2xl font-bold ${
                item.tone === "pink" ? "bg-softPink" : "bg-white"
              }`}
            >
              {item.text}
            </div>
          </div>
        ))}
      </div>

      {error ? (
        <div className="rounded-2xl border-2 border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-800">
          {error}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {["How am I doing?", "Motivate me!", "I'm stressed 🥺", "Tell me a joke"].map((item) => (
          <button
            key={item}
            type="button"
            disabled={sending}
            onClick={() => void sendMessage(item)}
            className="paw-pill bg-sunYellow/70 px-4 py-2.5 text-sm font-extrabold text-navyText disabled:opacity-50"
          >
            {item}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") void sendMessage(text);
          }}
          placeholder="Talk to your pup..."
          disabled={sending}
          className="paw-pill flex-1 bg-white px-4 py-3.5 text-base font-bold outline-none disabled:opacity-60"
        />
        <button
          type="button"
          disabled={sending || !text.trim()}
          onClick={() => void sendMessage(text)}
          className="paw-pill h-12 w-12 bg-babyBlue text-navyText grid place-items-center disabled:opacity-50"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
