"use client";

import Image from "next/image";
import { CheckCircleIcon, ShieldCheckIcon, LandmarkIcon, PercentIcon } from "@/components/ui/icons";

export interface CreatorHeroProps {
  creatorName?: string;
  category?: string;
  tagline?: string;
  bannerImage?: string;
  avatarImage?: string;
  showTrustPills?: boolean;
}

export function CreatorHero({
  creatorName = "Creator",
  category = "Gaming / Live Streaming / Community",
  tagline,
  bannerImage = "/images/creators/casetoo-banner.jpg",
  avatarImage = "/images/creators/casetoo-logo.jpg",
  showTrustPills = false,
}: CreatorHeroProps) {
  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B]">
      {/* Banner Image Container */}
      <div className="relative w-full h-48 sm:h-60 overflow-hidden bg-[#09090B]">
        <Image
          src={bannerImage}
          alt={`${creatorName} Streaming Banner`}
          fill
          priority
          className="object-cover object-center opacity-80"
        />
        <div className="absolute inset-0 bg-black/45" />

        <div className="absolute top-4 left-4 z-10 flex items-center px-2.5 py-1 rounded-md bg-[#09090B] border border-[#27272A] text-white text-[11px] font-medium uppercase tracking-wider">
          Live Stream
        </div>
      </div>

      {/* Creator Profile Information */}
      <div className="relative px-5 pb-5 pt-0 -mt-12 sm:-mt-14 flex flex-col sm:flex-row sm:items-end gap-4 z-10">
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-[#09090B] border-2 border-white dark:border-[#27272A] shrink-0">
          <Image
            src={avatarImage}
            alt={creatorName}
            fill
            className="object-cover"
          />
        </div>

        <div className="space-y-1.5 sm:pb-1 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl sm:text-3xl uppercase tracking-[0.06em] text-[#09090B] dark:text-white leading-tight">
              {creatorName}
            </h1>
            <CheckCircleIcon className="w-5 h-5 text-[#09090B] dark:text-white shrink-0" />
          </div>

          <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A1A1AA] font-sans">
            {category}
          </p>

          {tagline ? (
            <p className="text-xs sm:text-sm font-medium text-[#09090B] dark:text-zinc-200">
              {tagline}
            </p>
          ) : (
            <div className="flex items-center gap-1.5 pt-0.5 text-xs text-[#52525B] dark:text-[#A1A1AA] font-medium">
              <ShieldCheckIcon className="w-3.5 h-3.5 text-[#09090B] dark:text-white shrink-0" />
              <span>Direct Bank Settlement / 0% Platform Commission</span>
            </div>
          )}

          {showTrustPills && (
            <div className="flex flex-wrap items-center gap-2.5 pt-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A]">
                <LandmarkIcon className="w-3.5 h-3.5 text-[#09090B] dark:text-white shrink-0" />
                <div>
                  <div className="font-display text-[11px] uppercase tracking-wider text-[#09090B] dark:text-white leading-tight">
                    Instant
                  </div>
                  <div className="text-[10px] text-[#71717A] leading-tight">
                    Bank Settlement
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A]">
                <PercentIcon className="w-3.5 h-3.5 text-[#09090B] dark:text-white shrink-0" />
                <div>
                  <div className="font-mono tabular-nums font-bold text-xs text-[#09090B] dark:text-white leading-tight">
                    0%
                  </div>
                  <div className="text-[10px] text-[#71717A] leading-tight">
                    Platform Deduction
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A]">
                <ShieldCheckIcon className="w-3.5 h-3.5 text-[#09090B] dark:text-white shrink-0" />
                <div>
                  <div className="font-mono tabular-nums font-bold text-xs text-[#09090B] dark:text-white leading-tight">
                    100%
                  </div>
                  <div className="text-[10px] text-[#71717A] leading-tight">
                    Direct to Creator
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CreatorHero;
