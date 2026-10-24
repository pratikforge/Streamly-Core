"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CrownIcon, TrophyIcon, MedalIcon, StarIcon } from "@/components/ui/icons";
import { formatINR } from "@/lib/utils";

interface Supporter {
  rank: number;
  name: string;
  totalAmount: number;
  badge: string;
}

export default function OBSLeaderboardOverlay() {
  const params = useParams();
  const creatorId = (params?.creatorId as string) || "demo";

  // Zero-Fake Invariant: No hardcoded mock supporters
  const [supporters, setSupporters] = useState<Supporter[]>([]);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await fetch(`/api/leaderboard?creatorId=${creatorId}`);
        const data = await res.json();
        if (data.success && data.data?.topSupporters) {
          setSupporters(data.data.topSupporters.slice(0, 3));
        }
      } catch (err) {
        console.error("Failed to load leaderboard:", err);
      }
    };

    fetchLeaderboard();
    const interval = setInterval(fetchLeaderboard, 15000);
    return () => clearInterval(interval);
  }, [creatorId]);

  return (
    <div className="w-screen h-screen bg-transparent flex items-start justify-center p-6 select-none overflow-hidden">
      {/* 100% Transparent Container with Styled Floating Leaderboard for OBS */}
      <div className="w-full max-w-lg bg-zinc-950/95 backdrop-blur-md border border-zinc-800 rounded-2xl p-4 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800 mb-3">
          <div className="flex items-center gap-2">
            <TrophyIcon className="w-4 h-4 text-amber-400" />
            <span className="font-display font-extrabold text-white text-sm tracking-wider uppercase">
              TOP STREAM SUPPORTERS
            </span>
          </div>
          <span className="text-[11px] font-bold text-zinc-300 bg-zinc-800 px-2.5 py-0.5 rounded-full border border-zinc-700">
            THIS MONTH
          </span>
        </div>

        {/* Top 3 Supporters Cards or Empty Standby */}
        {supporters.length === 0 ? (
          <div className="py-4 text-center text-xs text-zinc-400">
            Awaiting live stream tips to populate monthly leaderboard
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            {supporters.map((s) => {
              const isRank1 = s.rank === 1;
              const isRank2 = s.rank === 2;

              return (
                <div
                  key={s.rank}
                  className={`flex-1 rounded-xl p-2.5 flex flex-col items-center text-center transition-all ${
                    isRank1
                      ? "bg-amber-500/15 border-2 border-amber-400/60 shadow-xs"
                      : isRank2
                      ? "bg-zinc-800/60 border border-zinc-700"
                      : "bg-zinc-900 border border-zinc-800"
                  }`}
                >
                  <div className="mb-1">
                    {isRank1 && <CrownIcon className="w-5 h-5 text-amber-400" />}
                    {isRank2 && <MedalIcon className="w-4 h-4 text-zinc-300" />}
                    {!isRank1 && !isRank2 && <StarIcon className="w-4 h-4 text-amber-600" />}
                  </div>

                  <div className="text-xs font-bold text-white truncate max-w-[90px] mb-0.5">
                    {s.name}
                  </div>

                  <div className="text-xs font-mono font-extrabold text-amber-400">
                    {formatINR(s.totalAmount)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
