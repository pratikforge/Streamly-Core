"use client";

import Image from "next/image";
import { SettingsIcon } from "@/components/ui/icons";
import { formatINR } from "@/lib/utils";

export interface MySetupCardProps {
  title?: string;
  currentAmount?: number;
  targetAmount?: number;
  setupImage?: string;
}

export function MySetupCard({
  title = "4K Dual PC Streaming Setup",
  currentAmount = 0,
  targetAmount = 150000,
  setupImage = "/images/creators/casetoo-banner.jpg",
}: MySetupCardProps) {
  const percentage = Math.min(
    100,
    Math.max(
      0,
      targetAmount > 0 ? Math.round((currentAmount / targetAmount) * 100) : 0
    )
  );

  return (
    <div className="w-full rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6 space-y-4 shadow-xs">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <SettingsIcon className="w-4 h-4 text-indigo-600 dark:text-zinc-300" />
          <h2 className="font-display font-extrabold text-lg sm:text-xl text-zinc-900 dark:text-zinc-100 tracking-tight">
            My Setup
          </h2>
        </div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          The streaming workstation hardware supported by direct community tips.
        </p>
      </div>

      {/* Setup Box with Image on Left & Goal Progress on Right */}
      <div className="flex flex-col sm:flex-row gap-4 items-center bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl p-3 sm:p-4">
        {/* Left: Setup Preview Thumbnail */}
        <div className="relative w-full sm:w-36 h-28 sm:h-28 rounded-lg overflow-hidden shrink-0 border border-zinc-200 dark:border-zinc-700">
          <Image
            src={setupImage}
            alt="Gaming Setup"
            fill
            className="object-cover"
          />
        </div>

        {/* Right: Funding Goal Progress */}
        <div className="flex-1 w-full space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display font-bold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 truncate">
              {title}
            </span>
            <span className="font-mono font-extrabold text-xs sm:text-sm text-indigo-600 dark:text-zinc-300 shrink-0">
              {percentage}%
            </span>
          </div>

          {/* Progress Bar */}
          <div className="relative w-full h-2 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden">
            <div
              className="h-full rounded-full bg-indigo-600 dark:bg-zinc-100 transition-all duration-500 ease-out"
              style={{ width: `${percentage}%` }}
            />
          </div>

          {/* Raised and Target Amount */}
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-600 dark:text-zinc-400">
            <span>
              {formatINR(currentAmount)}{" "}
              <span className="text-zinc-400 font-sans font-normal">raised</span>
            </span>
            <span>
              Target:{" "}
              <span className="text-zinc-800 dark:text-zinc-200 font-semibold">
                {formatINR(targetAmount)}
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MySetupCard;
