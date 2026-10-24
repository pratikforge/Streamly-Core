"use client";

import { TargetIcon } from "@/components/ui/icons";
import { formatINR } from "@/lib/utils";

export interface FundingGoalProps {
  title?: string;
  currentAmount?: number;
  targetAmount?: number;
}

export function FundingGoal({
  title = "Stream Milestone Goal",
  currentAmount = 0,
  targetAmount = 100000,
}: FundingGoalProps) {
  const percentage = Math.min(
    100,
    Math.max(
      0,
      targetAmount > 0 ? Math.round((currentAmount / targetAmount) * 100) : 0
    )
  );

  return (
    <div className="w-full rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 sm:p-5 space-y-3.5 shadow-xs">
      {/* Title & Percentage Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-lg bg-indigo-50 dark:bg-zinc-800 flex items-center justify-center shrink-0 border border-indigo-200 dark:border-zinc-700">
            <TargetIcon className="w-3.5 h-3.5 text-indigo-600 dark:text-zinc-300" />
          </div>
          <h2 className="font-display font-bold text-sm sm:text-base text-zinc-900 dark:text-zinc-100 truncate">
            {title}
          </h2>
        </div>
        <span className="font-mono font-extrabold text-sm sm:text-base text-indigo-600 dark:text-zinc-300 shrink-0 tracking-tight">
          {percentage}%
        </span>
      </div>

      {/* Horizontal Progress Bar */}
      <div className="relative w-full h-2.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden border border-zinc-200 dark:border-zinc-700">
        <div
          className="h-full rounded-full bg-indigo-600 dark:bg-zinc-100 transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Amounts Raised & Target */}
      <div className="flex items-center justify-between text-xs font-mono">
        <span className="font-semibold text-zinc-900 dark:text-zinc-100">
          {formatINR(currentAmount)}{" "}
          <span className="text-zinc-500 font-sans font-normal">raised</span>
        </span>
        <span className="text-zinc-500 dark:text-zinc-400">
          Target:{" "}
          <span className="font-semibold text-zinc-800 dark:text-zinc-200">
            {formatINR(targetAmount)}
          </span>
        </span>
      </div>
    </div>
  );
}

export default FundingGoal;
