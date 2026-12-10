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
    <div className="w-full rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-5 sm:p-6 space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <StarIcon className="w-4 h-4 text-[#09090B] dark:text-white shrink-0" />
          <h2 className="font-display text-base sm:text-lg uppercase tracking-[0.06em] text-[#09090B] dark:text-white">
            About {creatorName}
          </h2>
        </div>
        <div className="h-0.5 w-12 bg-[#09090B] dark:bg-white mt-2" />
      </div>

      <div className="space-y-3 text-xs sm:text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed font-sans">
        <p>
          I&apos;m {creatorName}, a passionate gamer and content creator broadcasting high-energy gaming highlights and live community streams.
        </p>
        <p>
          Every tip sent here bypasses high app-store commissions and goes directly into the creator&apos;s verified bank account via UPI.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 pt-1">
        {benefits.map((b, i) => {
          const Icon = b.icon;
          return (
            <div
              key={i}
              className="rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A] p-3 flex flex-col justify-between space-y-2"
            >
              <div className="flex items-center gap-2">
                <Icon className="w-4 h-4 text-[#09090B] dark:text-white shrink-0" />
                <div>
                  <div className="font-display text-xs uppercase tracking-wider text-[#09090B] dark:text-white leading-tight">
                    {b.title}
                  </div>
                  <div className="text-[11px] text-[#71717A] leading-tight">
                    {b.subtitle}
                  </div>
                </div>
              </div>
              <div className="text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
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
