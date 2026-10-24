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
    <div className="w-full rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 sm:p-5 space-y-4 shadow-xs">
      {/* Header Tabs */}
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center gap-6 text-xs sm:text-sm">
          <button
            type="button"
            onClick={() => setActiveTab("RECENT")}
            className={`relative pb-3 flex items-center gap-2 font-bold transition-colors cursor-pointer ${
              activeTab === "RECENT"
                ? "text-zinc-900 dark:text-zinc-100"
                : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            <UsersIcon className="w-4 h-4 text-indigo-600 dark:text-zinc-300" />
            <span>Recent Supporters</span>
            {activeTab === "RECENT" && (
              <span className="absolute -bottom-3 left-0 right-0 h-0.5 bg-zinc-900 dark:bg-zinc-100" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("TOP")}
            className={`relative pb-3 flex items-center gap-2 font-bold transition-colors cursor-pointer ${
              activeTab === "TOP"
                ? "text-zinc-900 dark:text-zinc-100"
                : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            <TrophyIcon className="w-4 h-4 text-amber-500" />
            <span>Top Supporters</span>
            {activeTab === "TOP" && (
              <span className="absolute -bottom-3 left-0 right-0 h-0.5 bg-zinc-900 dark:bg-zinc-100" />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab(activeTab === "RECENT" ? "TOP" : "RECENT")}
          className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-1 transition-colors group cursor-pointer"
        >
          <span>View All</span>
          <ArrowRightIcon className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>

      {/* Supporter Rows or Empty State */}
      {list.length === 0 ? (
        <div className="py-8 text-center space-y-2">
          <div className="w-9 h-9 mx-auto rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400">
            <UsersIcon className="w-4 h-4" />
          </div>
          <div className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            No supporter tips recorded yet.
          </div>
          <div className="text-[11px] text-zinc-400 dark:text-zinc-500">
            Send a tip via UPI above to appear on the leaderboard!
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {list.slice(0, 5).map((supporter, idx) => {
            const rank = idx + 1;
            return (
              <div
                key={supporter.id || idx}
                className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-100 dark:border-zinc-700/60 transition-colors"
              >
                {/* Rank & User Info */}
                <div className="flex items-center gap-3 min-w-0">
                  {/* Rank Badge */}
                  <div className="w-6 h-6 flex items-center justify-center shrink-0">
                    {rank === 1 ? (
                      <div className="w-6 h-6 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold text-xs">
                        1
                      </div>
                    ) : rank === 2 ? (
                      <div className="w-6 h-6 rounded-md bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-600 flex items-center justify-center font-bold text-xs">
                        2
                      </div>
                    ) : rank === 3 ? (
                      <div className="w-6 h-6 rounded-md bg-amber-700/10 text-amber-700 dark:text-amber-500 border border-amber-700/30 flex items-center justify-center font-bold text-xs">
                        3
                      </div>
                    ) : (
                      <span className="text-zinc-400 font-bold text-xs">
                        {rank}
                      </span>
                    )}
                  </div>

                  {/* Avatar */}
                  <div className="relative w-8 h-8 rounded-full overflow-hidden bg-zinc-200 dark:bg-zinc-700 shrink-0">
                    {supporter.avatar ? (
                      <Image
                        src={supporter.avatar}
                        alt={supporter.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs font-bold text-zinc-600 dark:text-zinc-300">
                        {supporter.name ? supporter.name.charAt(0) : "S"}
                      </div>
                    )}
                  </div>

                  {/* Name & Message */}
                  <div className="min-w-0">
                    <div className="font-display font-bold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 truncate">
                      {supporter.name}
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                      {supporter.message}
                    </div>
                  </div>
                </div>

                {/* Amount & Timestamp */}
                <div className="text-right shrink-0 pl-3">
                  <div className="font-mono font-bold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100">
                    {formatINR(supporter.amount)}
                  </div>
                  <div className="text-[10px] text-zinc-400">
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
