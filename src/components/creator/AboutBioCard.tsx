"use client";

import { StarIcon, LandmarkIcon, PercentIcon, ShieldCheckIcon } from "@/components/ui/icons";

export interface AboutBioCardProps {
  creatorName?: string;
}

export function AboutBioCard({ creatorName = "Creator" }: AboutBioCardProps) {
  const benefits = [
    {
      icon: LandmarkIcon,
      title: "Direct",
      subtitle: "Bank Settlement",
      description: "Direct UPI payments",
    },
    {
      icon: PercentIcon,
      title: "0%",
      subtitle: "Platform Deduction",
      description: "Zero fees deducted",
    },
    {
      icon: ShieldCheckIcon,
      title: "100%",
      subtitle: "Direct Support",
      description: "No hidden cuts",
    },
  ];

  return (
    <div className="w-full rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6 space-y-5 shadow-xs">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <StarIcon className="w-4 h-4 text-amber-500" />
          <h2 className="font-display font-extrabold text-lg sm:text-xl text-zinc-900 dark:text-zinc-100 tracking-tight">
            About {creatorName}
          </h2>
        </div>
        <div className="h-0.5 w-12 bg-zinc-900 dark:bg-zinc-100 rounded-full mt-2" />
      </div>

      {/* Bio Paragraphs */}
      <div className="space-y-3.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed font-normal">
        <p>
          I&apos;m {creatorName}, a passionate gamer and content creator broadcasting high-energy gaming highlights and live community streams.
        </p>
        <p>
          Every tip sent here bypasses high app-store commissions and goes directly into the creator&apos;s verified bank account via UPI.
        </p>
      </div>

      {/* Support Benefits Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 pt-2">
        {benefits.map((b, i) => {
          const Icon = b.icon;
          return (
            <div
              key={i}
              className="rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 p-3 flex flex-col justify-between space-y-2 shadow-xs"
            >
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-md bg-zinc-100 dark:bg-zinc-700 flex items-center justify-center shrink-0">
                  <Icon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <div className="font-display font-extrabold text-xs text-zinc-900 dark:text-zinc-100 leading-tight">
                    {b.title}
                  </div>
                  <div className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-tight">
                    {b.subtitle}
                  </div>
                </div>
              </div>
              <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">
                {b.description}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AboutBioCard;
