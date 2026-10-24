"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { SmileIcon, SendHorizontalIcon } from "@/components/ui/icons";

interface ChatMessage {
  id: string;
  sender: string;
  message: string;
  avatar?: string;
  badge?: string;
  color?: string;
}

export function LiveChat() {
  // Zero-Fake Invariant: No hardcoded fake chat messages pre-seeded
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) return;

    const newMessage: ChatMessage = {
      id: `m_${Date.now()}`,
      sender: "You",
      message: trimmed,
      avatar: "/brand/streamly-icon.png",
      color: "text-indigo-600 dark:text-zinc-300",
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
    <div className="w-full rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 sm:p-5 flex flex-col justify-between space-y-3.5 shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-zinc-100 dark:border-zinc-800">
        <h3 className="font-display font-bold text-sm sm:text-base text-zinc-900 dark:text-zinc-100">
          Live Chat
        </h3>
        <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
          <span>Connected</span>
        </div>
      </div>

      {/* Messages Stream */}
      <div
        ref={chatScrollRef}
        className="space-y-2.5 max-h-56 sm:max-h-64 overflow-y-auto pr-1"
      >
        {messages.length === 0 ? (
          <div className="py-10 text-center space-y-1 text-xs text-zinc-400 dark:text-zinc-500">
            <div>No live chat messages yet.</div>
            <div className="text-[11px]">Send a message below to join the live stream discussion!</div>
          </div>
        ) : (
          messages.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-2.5 text-xs sm:text-[13px] leading-relaxed group"
            >
              <div className="relative w-6 h-6 rounded-full overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 shrink-0 mt-0.5">
                {item.avatar ? (
                  <Image
                    src={item.avatar}
                    alt={item.sender}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-bold text-[10px] text-zinc-600 dark:text-zinc-300">
                    {item.sender.charAt(0)}
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <span className={`font-bold mr-1.5 ${item.color || "text-zinc-900 dark:text-zinc-100"}`}>
                  {item.sender}
                </span>
                <span className="text-zinc-700 dark:text-zinc-300 break-words">
                  {item.message}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input Field */}
      <form onSubmit={handleSend} className="pt-1">
        <div className="rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus-within:border-indigo-600 px-3 py-2 flex items-center gap-2 transition-colors">
          <button
            type="button"
            aria-label="Add emoji"
            className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors p-0.5 shrink-0"
          >
            <SmileIcon className="w-4 h-4" />
          </button>

          <input
            type="text"
            placeholder="Say something..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value.slice(0, 200))}
            maxLength={200}
            className="bg-transparent text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none flex-1 min-w-0"
          />

          <span className="text-[10px] text-zinc-400 font-mono shrink-0">
            {inputText.length}/200
          </span>

          <button
            type="submit"
            disabled={!inputText.trim()}
            aria-label="Send chat message"
            className="w-7 h-7 rounded-lg bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white disabled:opacity-40 text-white dark:text-zinc-900 flex items-center justify-center transition-colors shrink-0 shadow-xs cursor-pointer disabled:cursor-not-allowed"
          >
            <SendHorizontalIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
}

export default LiveChat;
