"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { formatINR } from "@/lib/utils";

interface GoalData {
  title: string;
  targetAmount: number;
  currentAmount: number;
}

export default function OBSGoalOverlay() {
  const params = useParams();
  const creatorId = (params?.creatorId as string) || "creator";

  const [goal, setGoal] = useState<GoalData>({
    title: "Stream Goal: Creator Milestone",
    targetAmount: 50000,
    currentAmount: 0,
  });

  useEffect(() => {
    const fetchGoal = async () => {
      try {
        const res = await fetch(`/api/goals?creatorId=${creatorId}`);
        const data = await res.json();
        if (data.success && data.data) {
          setGoal({
            title: data.data.title,
            targetAmount: data.data.targetAmount,
            currentAmount: data.data.currentAmount,
          });
        }
      } catch (err) {
        console.error("Failed to load goal:", err);
      }
    };

    fetchGoal();
    const interval = setInterval(fetchGoal, 10000); // 10s polling for live stream updates
    return () => clearInterval(interval);
  }, [creatorId]);

  const percentage = Math.min(
    100,
    goal.targetAmount > 0
      ? Math.round((goal.currentAmount / goal.targetAmount) * 100)
      : 0
  );

  return (
    <div className="w-screen h-screen bg-transparent flex items-start justify-center p-6 select-none overflow-hidden">
      {/* 100% Transparent Container with Styled Floating Bar for OBS */}
      <div className="w-full max-w-xl bg-zinc-950/90 backdrop-blur-md border border-zinc-800 rounded-2xl p-4 shadow-xl">
        
        {/* Goal Title & Status */}
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-950/50 border border-indigo-800/50 flex items-center justify-center text-indigo-400">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="6" />
                <circle cx="12" cy="12" r="2" />
              </svg>
            </div>
            <span className="font-display font-bold text-white text-sm sm:text-base tracking-wide truncate max-w-[280px]">
              {goal.title}
            </span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-200 border border-zinc-700 text-xs font-bold font-mono">
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-400" aria-hidden="true">
              <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
            </svg>
            <span>{percentage}%</span>
          </div>
        </div>

        {/* Progress Bar Container */}
        <div className="relative w-full h-4 bg-white/10 rounded-full overflow-hidden p-0.5 border border-white/15">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-indigo-500 to-emerald-400 transition-all duration-700 ease-out"
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* Amount Figures */}
        <div className="flex items-center justify-between text-xs font-bold mt-2 font-mono">
          <span className="text-emerald-400 drop-shadow">
            {formatINR(goal.currentAmount)}
          </span>
          <span className="text-zinc-400">
            Target: {formatINR(goal.targetAmount)}
          </span>
        </div>

      </div>
    </div>
  );
}
