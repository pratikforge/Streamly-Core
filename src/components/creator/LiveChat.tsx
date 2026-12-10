"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
import Image from "next/image";
import { SendHorizontalIcon, ShieldAlertIcon, ShieldCheckIcon } from "@/components/ui/icons";

interface ChatMessage {
  id: string;
  sender: string;
  message: string;
  avatar?: string;
  censored?: boolean;
}

export interface LiveChatProps {
  creatorSlug?: string;
  moderationEnabled?: boolean;
}

export function LiveChat({
  creatorSlug = "casetoo",
  moderationEnabled = true,
}: LiveChatProps) {
  // Zero-Fake Invariant: No hardcoded fake chat messages pre-seeded
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [moderationNotice, setModerationNotice] = useState<{
    type: "censor" | "block";
    text: string;
  } | null>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const handleSend = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || isSending) return;

    setModerationNotice(null);
    let finalMessage = trimmed;
    let wasCensored = false;

    if (moderationEnabled) {
      setIsSending(true);
      try {
        const res = await fetch("/api/moderation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            sender: "You",
            channel: creatorSlug,
            source: "chat",
          }),
        });

        if (res.ok) {
          const payload = await res.json();
          const result = payload?.data ?? payload?.result ?? payload;
          const action = String(result?.action ?? "allow").toLowerCase();
          const sanitized = String(
            result?.censoredText ?? result?.sanitizedText ?? trimmed
          );

          if (action === "block") {
            setModerationNotice({
              type: "block",
              text:
                result?.reason ||
                "Chat message blocked by Chat Guard policy.",
            });
            setIsSending(false);
            return;
          }

          if (action === "censor" || action === "hold") {
            finalMessage = sanitized;
            wasCensored = true;
            setModerationNotice({
              type: "censor",
              text: "Sensitive terms censored in-place by Chat Guard.",
            });
          }
        }
      } catch {
        // Allow local fallback if moderation API is unavailable
      } finally {
        setIsSending(false);
      }
    }

    const newMessage: ChatMessage = {
      id: `m_${Date.now()}`,
      sender: "You",
      message: finalMessage,
      avatar: "/brand/streamly-icon.png",
      censored: wasCensored,
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputText("");
  };

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="w-full rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-4 sm:p-5 flex flex-col justify-between space-y-3.5">
      <div className="flex items-center justify-between pb-2.5 border-b border-[#E4E4E7] dark:border-[#27272A]">
        <h3 className="font-display text-sm uppercase tracking-[0.06em] text-[#09090B] dark:text-white">
          Live Chat
        </h3>
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
          <ShieldCheckIcon className="w-3.5 h-3.5 text-[#09090B] dark:text-white" />
          <span>{moderationEnabled ? "Guarded" : "Connected"}</span>
        </div>
      </div>

      <div
        ref={chatScrollRef}
        className="space-y-2.5 max-h-56 sm:max-h-64 overflow-y-auto pr-1"
      >
        {messages.length === 0 ? (
          <div className="py-8 text-center space-y-1 text-xs text-[#71717A]">
            <div>No live chat messages yet.</div>
            <div className="text-[11px]">
              Send a message below to join the live stream discussion.
            </div>
          </div>
        ) : (
          messages.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-2.5 text-xs sm:text-[13px] leading-relaxed"
            >
              <div className="relative w-6 h-6 rounded-full overflow-hidden bg-[#F4F4F5] dark:bg-[#27272A] shrink-0 mt-0.5">
                {item.avatar ? (
                  <Image
                    src={item.avatar}
                    alt={item.sender}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-bold text-[10px] text-[#09090B] dark:text-white">
                    {item.sender.charAt(0)}
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <span className="font-semibold mr-1.5 text-[#09090B] dark:text-white">
                  {item.sender}
                </span>
                {item.censored && (
                  <span className="mr-1.5 px-1.5 py-0.5 rounded border border-[#DC2626] dark:border-[#EF4444] text-[#DC2626] dark:text-[#EF4444] text-[10px] font-mono uppercase">
                    Censored
                  </span>
                )}
                <span className="text-[#52525B] dark:text-[#A1A1AA] break-words">
                  {item.message}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {moderationNotice && (
        <div
          role="alert"
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] border border-[#DC2626] dark:border-[#EF4444] text-[#DC2626] dark:text-[#EF4444] text-xs font-medium"
        >
          <ShieldAlertIcon className="w-3.5 h-3.5 shrink-0" />
          <span>{moderationNotice.text}</span>
        </div>
      )}

      <form onSubmit={handleSend} className="pt-1">
        <div
          className={`rounded-lg bg-white dark:bg-[#09090B] border px-3 h-9 flex items-center gap-2 transition-colors ${
            moderationNotice?.type === "block"
              ? "border-[#DC2626] dark:border-[#EF4444]"
              : "border-[#E4E4E7] dark:border-[#27272A] focus-within:border-[#09090B] dark:focus-within:border-white"
          }`}
        >
          <input
            type="text"
            placeholder="Say something..."
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value.slice(0, 200));
              if (moderationNotice) setModerationNotice(null);
            }}
            maxLength={200}
            className="bg-transparent text-xs text-[#09090B] dark:text-white placeholder:text-[#71717A] focus:outline-none flex-1 min-w-0"
          />

          <span className="text-[10px] text-[#71717A] font-mono tabular-nums shrink-0">
            {inputText.length}/200
          </span>

          <button
            type="submit"
            disabled={!inputText.trim() || isSending}
            aria-label="Send chat message"
            className="w-7 h-7 rounded-md bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] disabled:opacity-40 flex items-center justify-center transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <SendHorizontalIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
}

export default LiveChat;
