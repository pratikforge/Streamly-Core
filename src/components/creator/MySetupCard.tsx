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
    Math.max(0, targetAmount > 0 ? Math.round((currentAmount / targetAmount) * 100) : 0)
  );

  return (
    <div className="w-full rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-5 sm:p-6 space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <SettingsIcon className="w-4 h-4 text-[#09090B] dark:text-white shrink-0" />
          <h2 className="font-display text-base sm:text-lg uppercase tracking-[0.06em] text-[#09090B] dark:text-white">
            My Setup
          </h2>
        </div>
        <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] mt-1">
          The streaming workstation hardware supported by direct community tips.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center pt-2 border-t border-[#E4E4E7] dark:border-[#27272A]">
        <div className="relative w-full sm:w-36 h-28 rounded-lg overflow-hidden shrink-0 bg-[#09090B]">
          <Image
            src={setupImage}
            alt="Gaming Setup"
            fill
            className="object-cover"
          />
        </div>

        <div className="flex-1 w-full space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-sans font-semibold text-xs sm:text-sm text-[#09090B] dark:text-white truncate">
              {title}
            </span>
            <span className="font-mono tabular-nums font-bold text-xs sm:text-sm text-[#09090B] dark:text-white shrink-0">
              {percentage}%
            </span>
          </div>

          <div className="relative w-full h-2 rounded-full bg-[#F4F4F5] dark:bg-[#09090B] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#09090B] dark:bg-white transition-all duration-500 ease-out"
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
            <span>
              {formatINR(currentAmount)}{" "}
              <span className="text-[#71717A] font-sans font-normal">raised</span>
            </span>
            <span>
              Target:{" "}
              <span className="text-[#09090B] dark:text-white font-semibold">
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
