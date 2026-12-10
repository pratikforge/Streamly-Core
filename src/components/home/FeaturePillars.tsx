"use client";

import Link from "next/link";
import {
  HeartIcon,
  BellIcon,
  LayoutGridIcon,
  BarChartIcon,
  ArrowUpRightIcon,
} from "@/components/ui/icons";

export function FeaturePillars() {
  const pillars = [
    {
      id: "donations",
      code: "01",
      icon: HeartIcon,
      title: "DIRECT TIPS",
      description: "Let your audience support you via instant UPI with zero platform hold.",
      href: "/dashboard",
    },
    {
      id: "alerts",
      code: "02",
      icon: BellIcon,
      title: "LIVE ALERTS",
      description: "Broadcast crisp, transparent OBS browser source alerts in real time.",
      href: "/dashboard",
    },
    {
      id: "widgets",
      code: "03",
      icon: LayoutGridIcon,
      title: "STREAM WIDGETS",
      description: "Funding goals, moderated chat feeds, and live supporter ledgers.",
      href: "/dashboard",
    },
    {
      id: "analytics",
      code: "04",
      icon: BarChartIcon,
      title: "ANALYTICS",
      description: "Track stream revenue, peak hype windows, and supporter retention.",
      href: "/dashboard",
    },
  ];

  return (
    <section className="py-14 sm:py-20 bg-[#FAFAFA] dark:bg-[#111113] border-b border-[#E4E4E7] dark:border-[#27272A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Link
                key={pillar.id}
                href={pillar.href}
                className="group bg-white dark:bg-[#18181B] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A]/60 rounded-xl p-6 border border-[#E4E4E7] dark:border-[#27272A] hover:border-[#D4D4D8] dark:hover:border-[#3F3F46] transition-colors flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Icon className="w-5 h-5 text-[#09090B] dark:text-white" />
                    <span className="font-mono text-[11px] text-[#71717A]">
                      {pillar.code}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display text-sm uppercase tracking-[0.06em] text-[#09090B] dark:text-white">
                      {pillar.title}
                    </h3>
                    <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#E4E4E7] dark:border-[#27272A] flex items-center justify-between text-xs font-medium text-[#52525B] dark:text-[#A1A1AA] group-hover:text-[#09090B] dark:group-hover:text-white transition-colors">
                  <span>Configure</span>
                  <ArrowUpRightIcon className="w-4 h-4" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
