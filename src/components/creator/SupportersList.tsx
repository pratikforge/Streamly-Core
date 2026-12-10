"use client";

import { useState } from "react";
import Image from "next/image";
import { UsersIcon, TrophyIcon, ArrowRightIcon } from "@/components/ui/icons";
import { formatINR } from "@/lib/utils";

export interface SupporterItem {
  id: string;
  rank: number;
  name: string;
  message: string;
  amount: number;
  timeAgo: string;
  avatar?: string;
  badge?: string;
}

export interface SupportersListProps {
  recentSupporters?: SupporterItem[];
  topSupporters?: SupporterItem[];
}

export function SupportersList({
  recentSupporters = [],
  topSupporters = [],
}: SupportersListProps) {
  const [activeTab, setActiveTab] = useState<"RECENT" | "TOP">("RECENT");
  const list = activeTab === "RECENT" ? recentSupporters : topSupporters;

  return (
    <div className="w-full rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-[#E4E4E7] dark:border-[#27272A] pb-3">
        <div className="flex items-center gap-6 text-xs sm:text-sm">
          <button
            type="button"
            onClick={() => setActiveTab("RECENT")}
            className={`relative pb-3 flex items-center gap-2 font-semibold transition-colors cursor-pointer ${
              activeTab === "RECENT"
                ? "text-[#09090B] dark:text-white"
                : "text-[#52525B] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white"
            }`}
          >
            <UsersIcon className="w-4 h-4 shrink-0" />
            <span>Recent Supporters</span>
            {activeTab === "RECENT" && (
              <span className="absolute -bottom-3 left-0 right-0 h-0.5 bg-[#09090B] dark:bg-white" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("TOP")}
            className={`relative pb-3 flex items-center gap-2 font-semibold transition-colors cursor-pointer ${
              activeTab === "TOP"
                ? "text-[#09090B] dark:text-white"
                : "text-[#52525B] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white"
            }`}
          >
            <TrophyIcon className="w-4 h-4 shrink-0" />
            <span>Top Supporters</span>
            {activeTab === "TOP" && (
              <span className="absolute -bottom-3 left-0 right-0 h-0.5 bg-[#09090B] dark:bg-white" />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab(activeTab === "RECENT" ? "TOP" : "RECENT")}
          className="text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white flex items-center gap-1 transition-colors group cursor-pointer"
        >
          <span>View All</span>
          <ArrowRightIcon className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>

      {list.length === 0 ? (
        <div className="py-8 text-center space-y-2">
          <UsersIcon className="w-5 h-5 mx-auto text-[#71717A]" />
          <div className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
            No supporter tips recorded yet.
          </div>
          <div className="text-[11px] text-[#71717A]">
            Send a tip via UPI above to appear on the leaderboard.
          </div>
        </div>
      ) : (
        <div className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
          {list.slice(0, 5).map((supporter, idx) => {
            const rank = idx + 1;
            return (
              <div
                key={supporter.id || idx}
                className="flex items-center justify-between py-2.5 sm:py-3 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-6 h-6 flex items-center justify-center shrink-0">
                    {rank === 1 ? (
                      <span className="w-6 h-6 rounded-md bg-[#09090B] text-white dark:bg-white dark:text-[#09090B] flex items-center justify-center font-mono tabular-nums font-bold text-xs">
                        1
                      </span>
                    ) : (
                      <span className="font-mono tabular-nums text-[#71717A] font-semibold text-xs">
                        {rank}
                      </span>
                    )}
                  </div>

                  <div className="relative w-8 h-8 rounded-full overflow-hidden bg-[#F4F4F5] dark:bg-[#27272A] shrink-0">
                    {supporter.avatar ? (
                      <Image
                        src={supporter.avatar}
                        alt={supporter.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs font-bold text-[#09090B] dark:text-white">
                        {supporter.name ? supporter.name.charAt(0) : "S"}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="font-sans font-semibold text-xs sm:text-sm text-[#09090B] dark:text-white truncate">
                      {supporter.name}
                    </div>
                    <div className="text-[11px] text-[#52525B] dark:text-[#A1A1AA] truncate">
                      {supporter.message}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0 pl-3">
                  <div className="font-mono tabular-nums font-bold text-xs sm:text-sm text-[#09090B] dark:text-white">
                    {formatINR(supporter.amount)}
                  </div>
                  <div className="font-mono tabular-nums text-[10px] text-[#71717A]">
                    {supporter.timeAgo}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SupportersList;
