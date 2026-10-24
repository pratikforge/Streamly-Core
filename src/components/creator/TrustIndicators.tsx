"use client";

import { LandmarkIcon, PercentIcon, ShieldCheckIcon } from "@/components/ui/icons";

export function TrustIndicators() {
  const benefits = [
    {
      icon: LandmarkIcon,
      title: "Direct",
      subtitle: "Bank Settlement",
    },
    {
      icon: PercentIcon,
      title: "0%",
      subtitle: "Platform Deduction",
    },
    {
      icon: ShieldCheckIcon,
      title: "100%",
      subtitle: "Direct Support",
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-2.5 sm:gap-3 w-full">
      {benefits.map((b, i) => {
        const Icon = b.icon;
        return (
          <div
            key={i}
            className="rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-3 sm:p-3.5 flex items-center gap-2.5 sm:gap-3 transition-colors shadow-xs"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center shrink-0">
              <Icon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-extrabold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 leading-tight">
                {b.title}
              </div>
              <div className="text-[10px] sm:text-[11px] text-zinc-500 dark:text-zinc-400 leading-tight truncate">
                {b.subtitle}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default TrustIndicators;
