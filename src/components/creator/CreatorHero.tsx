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
  category = "Gaming • Live Streaming • Community",
  tagline,
  bannerImage = "/images/creators/casetoo-banner.jpg",
  avatarImage = "/images/creators/casetoo-logo.jpg",
  showTrustPills = false,
}: CreatorHeroProps) {
  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs group">
      {/* Banner Image Container */}
      <div className="relative w-full h-52 sm:h-64 overflow-hidden bg-zinc-950">
        <Image
          src={bannerImage}
          alt={`${creatorName} Streaming Banner`}
          fill
          priority
          className="object-cover object-center"
        />

        {/* Ambient Dark Vignette Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />

        {/* Status Badge without pulsing dot */}
        <div className="absolute top-4 left-4 z-10 flex items-center px-3 py-1 rounded-md bg-zinc-900/90 backdrop-blur-md border border-zinc-700 text-white text-xs font-semibold tracking-wide">
          <span className="uppercase text-[11px] font-bold">
            Live Stream
          </span>
        </div>
      </div>

      {/* Creator Profile Information Overlay */}
      <div className="relative px-5 pb-5 pt-0 -mt-12 sm:-mt-14 flex flex-col sm:flex-row sm:items-end gap-4 z-10">
        {/* Creator Avatar Square */}
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-zinc-900 border-2 border-white dark:border-zinc-800 shadow-md shrink-0">
          <Image
            src={avatarImage}
            alt={creatorName}
            fill
            className="object-cover"
          />
        </div>

        {/* Creator Text Info */}
        <div className="space-y-1 sm:pb-1 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-zinc-900 dark:text-white tracking-tight">
              {creatorName}
            </h1>
            <div className="relative">
              <CheckCircleIcon className="w-5 h-5 text-indigo-600 dark:text-zinc-300" />
            </div>
          </div>

          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-medium">
            {category}
          </p>

          {tagline ? (
            <p className="text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              {tagline}
            </p>
          ) : (
            <div className="flex items-center gap-1.5 pt-0.5 text-xs text-zinc-600 dark:text-zinc-400 font-medium">
              <ShieldCheckIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Direct Bank Settlement • 0% Platform Commission</span>
            </div>
          )}

          {/* Optional inline trust pills for About page */}
          {showTrustPills && (
            <div className="flex flex-wrap items-center gap-2.5 pt-3">
              <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
                <div className="w-7 h-7 rounded-md bg-zinc-100 dark:bg-zinc-700 flex items-center justify-center shrink-0">
                  <LandmarkIcon className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-300" />
                </div>
                <div>
                  <div className="font-display font-extrabold text-xs text-zinc-900 dark:text-zinc-100 leading-tight">Instant</div>
                  <div className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-tight">Bank Settlement</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
                <div className="w-7 h-7 rounded-md bg-zinc-100 dark:bg-zinc-700 flex items-center justify-center shrink-0">
                  <PercentIcon className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-300" />
                </div>
                <div>
                  <div className="font-display font-extrabold text-xs text-zinc-900 dark:text-zinc-100 leading-tight">0%</div>
                  <div className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-tight">Platform Deduction</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
                <div className="w-7 h-7 rounded-md bg-zinc-100 dark:bg-zinc-700 flex items-center justify-center shrink-0">
                  <ShieldCheckIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <div className="font-display font-extrabold text-xs text-zinc-900 dark:text-zinc-100 leading-tight">100%</div>
                  <div className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-tight">Direct to Creator</div>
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
