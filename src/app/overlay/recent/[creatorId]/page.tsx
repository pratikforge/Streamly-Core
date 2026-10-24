"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ZapIcon, SparklesIcon } from "@/components/ui/icons";
import { formatINR } from "@/lib/utils";

interface RecentTip {
  id: string;
  name: string;
  amount: number;
  time: string;
}

export default function OBSRecentTipsTicker() {
  const params = useParams();
  const creatorId = (params?.creatorId as string) || "demo";

  // Zero-Fake Invariant: No hardcoded demo tips
  const [tips, setTips] = useState<RecentTip[]>([]);

  useEffect(() => {
    // Listen to live SSE events for any incoming tip
    let es: EventSource | null = null;
    try {
      es = new EventSource(`/api/alerts/events?creatorId=${creatorId}`);
      es.addEventListener("alert", (event) => {
        try {
          const alert = JSON.parse(event.data);
          setTips((prev) => [
            {
              id: alert.id || String(Date.now()),
              name: alert.tipperName || "Supporter",
              amount: alert.amount || 100,
              time: "Just now",
            },
            ...prev.slice(0, 4),
          ]);
        } catch {}
      });
    } catch {}

    return () => {
      es?.close();
    };
  }, [creatorId]);

  return (
    <div className="w-screen h-screen bg-transparent flex items-start justify-center p-4 select-none overflow-hidden">
      <div className="flex items-center gap-3 bg-zinc-950/90 backdrop-blur-md border border-zinc-800 rounded-2xl px-4 py-2.5 shadow-2xl">
        {/* Badge */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-800 text-white text-xs font-bold shrink-0 border border-zinc-700">
          <ZapIcon className="w-3.5 h-3.5 text-amber-300" />
          <span>RECENT TIPS</span>
        </div>

        {/* Ticker Items or Standby */}
        {tips.length === 0 ? (
          <div className="text-xs text-zinc-400 italic px-2">
            Awaiting live stream tips...
          </div>
        ) : (
          <div className="flex items-center gap-4 overflow-hidden">
            {tips.map((tip) => (
              <div
                key={tip.id}
                className="flex items-center gap-2 text-xs font-semibold whitespace-nowrap animate-fade-in"
              >
                <SparklesIcon className="w-3 h-3 text-amber-400" />
                <span className="text-zinc-200">{tip.name}</span>
                <span className="text-amber-400 font-mono font-bold">
                  {formatINR(tip.amount)}
                </span>
                <span className="text-zinc-500 text-[10px]">{tip.time}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
