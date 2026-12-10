"use client";

import { HeartIcon, UsersIcon, PlayIcon, CalendarIcon, GamepadIcon } from "@/components/ui/icons";

export interface CreatorStatsProps {
  followers?: string;
  watching?: string;
  totalViews?: string;
  extended?: boolean;
}

export function CreatorStats({
  followers = "128K",
  watching = "2.4K",
  totalViews = "1.2M",
  extended = false,
}: CreatorStatsProps) {
  const baseStats = [
    { icon: HeartIcon, value: followers, label: "Followers" },
    { icon: UsersIcon, value: watching, label: "Watching" },
    { icon: PlayIcon, value: totalViews, label: "Total Views" },
  ];

  const extendedStats = [
    ...baseStats,
    { icon: CalendarIcon, value: "2021", label: "Started Streaming" },
    { icon: GamepadIcon, value: "PC & Console", label: "Platform" },
    { icon: UsersIcon, value: "Active", label: "Community" },
  ];

  const stats = extended ? extendedStats : baseStats;

  return (
    <div
      className={`grid gap-2.5 sm:gap-3 w-full ${
        extended ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6" : "grid-cols-3"
      }`}
    >
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <div
            key={i}
            className={`rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-3 sm:p-3.5 ${
              extended ? "flex items-center gap-3" : "flex flex-col justify-center gap-1.5"
            }`}
          >
            <Icon className="w-4 h-4 text-[#52525B] dark:text-[#A1A1AA] shrink-0" />
            <div className="min-w-0">
              <div className="font-mono tabular-nums font-bold text-xs sm:text-sm text-[#09090B] dark:text-white truncate">
                {stat.value}
              </div>
              <div className="text-[11px] font-medium text-[#71717A] uppercase tracking-wider truncate">
                {stat.label}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default CreatorStats;
