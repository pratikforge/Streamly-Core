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
    {
      icon: HeartIcon,
      value: followers,
      label: "Followers",
      iconClass: "text-rose-500",
    },
    {
      icon: UsersIcon,
      value: watching,
      label: "Watching",
      iconClass: "text-indigo-600 dark:text-zinc-300",
    },
    {
      icon: PlayIcon,
      value: totalViews,
      label: "Total Views",
      iconClass: "text-indigo-600 dark:text-zinc-300",
    },
  ];

  const extendedStats = [
    ...baseStats,
    {
      icon: CalendarIcon,
      value: "2021",
      label: "Started Streaming",
      iconClass: "text-zinc-500",
    },
    {
      icon: GamepadIcon,
      value: "PC & Console",
      label: "Platform",
      iconClass: "text-zinc-500",
    },
    {
      icon: UsersIcon,
      value: "Active",
      label: "Community",
      iconClass: "text-zinc-500",
    },
  ];

  const stats = extended ? extendedStats : baseStats;

  return (
    <div
      className={`grid gap-2.5 sm:gap-3 w-full ${
        extended
          ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
          : "grid-cols-3"
      }`}
    >
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <div
            key={i}
            className={`rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-3 sm:p-3.5 transition-colors shadow-xs ${
              extended ? "flex items-center gap-3" : "flex flex-col justify-center"
            }`}
          >
            <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0 mb-1.5">
              <Icon className={`w-4 h-4 ${stat.iconClass}`} />
            </div>
            <div className="min-w-0">
              <div className="font-display font-extrabold text-xs sm:text-sm lg:text-sm text-zinc-900 dark:text-zinc-100 tracking-tight truncate">
                {stat.value}
              </div>
              <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium truncate">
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
