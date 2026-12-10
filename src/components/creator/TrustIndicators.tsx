"use client";

import { LandmarkIcon, PercentIcon, ShieldCheckIcon } from "@/components/ui/icons";

export function TrustIndicators() {
  const benefits = [
    { icon: LandmarkIcon, title: "Direct", subtitle: "Bank Settlement" },
    { icon: PercentIcon, title: "0%", subtitle: "Platform Deduction" },
    { icon: ShieldCheckIcon, title: "100%", subtitle: "Direct Support" },
  ];

  return (
    <div className="grid grid-cols-3 gap-2.5 sm:gap-3 w-full">
      {benefits.map((b, i) => {
        const Icon = b.icon;
        return (
          <div
            key={i}
            className="rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-3 sm:p-3.5 flex items-center gap-2.5 sm:gap-3"
          >
            <Icon className="w-4 h-4 text-[#09090B] dark:text-white shrink-0" />
            <div className="min-w-0">
              <div className="font-display text-xs uppercase tracking-wider text-[#09090B] dark:text-white leading-tight">
                {b.title}
              </div>
              <div className="text-[11px] text-[#71717A] leading-tight truncate">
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
