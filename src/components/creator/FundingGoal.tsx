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
    Math.max(0, targetAmount > 0 ? Math.round((currentAmount / targetAmount) * 100) : 0)
  );

  return (
    <div className="w-full rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-4 sm:p-5 space-y-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <TargetIcon className="w-4 h-4 text-[#09090B] dark:text-white shrink-0" />
          <h2 className="font-display text-sm sm:text-base uppercase tracking-[0.06em] text-[#09090B] dark:text-white truncate">
            {title}
          </h2>
        </div>
        <span className="font-mono tabular-nums font-bold text-sm text-[#09090B] dark:text-white shrink-0">
          {percentage}%
        </span>
      </div>

      <div className="relative w-full h-2 rounded-full bg-[#F4F4F5] dark:bg-[#09090B] overflow-hidden border border-[#E4E4E7] dark:border-[#27272A]">
        <div
          className="h-full rounded-full bg-[#09090B] dark:bg-white transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-xs font-mono tabular-nums">
        <span className="font-semibold text-[#09090B] dark:text-white">
          {formatINR(currentAmount)}{" "}
          <span className="text-[#71717A] font-sans font-normal">raised</span>
        </span>
        <span className="text-[#52525B] dark:text-[#A1A1AA]">
          Target:{" "}
          <span className="font-semibold text-[#09090B] dark:text-white">
            {formatINR(targetAmount)}
          </span>
        </span>
      </div>
    </div>
  );
}

export default FundingGoal;
