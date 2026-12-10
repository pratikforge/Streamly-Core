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
    <div data-overlay-root className="obs-overlay-canvas w-screen h-screen bg-transparent flex items-start justify-center p-6 select-none overflow-hidden">
      {/* 100% Transparent Container with Styled Floating Bar for OBS */}
      <div className="w-full max-w-xl bg-[#09090B]/95 backdrop-blur-md border border-[#27272A] rounded-xl p-4">
        
        {/* Goal Title & Status */}
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#18181B] border border-[#27272A] flex items-center justify-center text-white">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="6" />
                <circle cx="12" cy="12" r="2" />
              </svg>
            </div>
            <span className="font-sans font-semibold text-white text-sm sm:text-base tracking-tight truncate max-w-[280px]">
              {goal.title}
            </span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#18181B] text-white border border-[#27272A] text-xs font-bold font-mono tabular-nums">
            <span>{percentage}%</span>
          </div>
        </div>

        {/* Progress Bar Container */}
        <div className="relative w-full h-3 bg-[#18181B] rounded-full overflow-hidden border border-[#27272A]">
          <div
            className="h-full rounded-full bg-white transition-all duration-700 ease-out"
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* Amount Figures */}
        <div className="flex items-center justify-between text-xs font-bold mt-2 font-mono tabular-nums">
          <span className="text-white">
            {formatINR(goal.currentAmount)}
          </span>
          <span className="text-[#A1A1AA]">
            Target: {formatINR(goal.targetAmount)}
          </span>
        </div>

      </div>
    </div>
  );
}
