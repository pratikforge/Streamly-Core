"use client";

import Image from "next/image";
import { CheckIcon } from "@/components/ui/icons";
import { StreamlyBrandLogo } from "@/components/brand/StreamlyBrandLogo";

export function CreatorTrust() {
  const benefits = [
    "0% platform commission on direct UPI tips",
    "Complete creative control over OBS overlays",
    "Works with YouTube, Twitch, Kick, and OBS Studio",
    "Real-time AI moderation and PII redaction",
    "Instant bank settlement with zero payout delay",
  ];

  return (
    <section
      id="creators"
      className="py-20 sm:py-28 bg-[#FAFAFA] dark:bg-[#111113] border-b border-[#E4E4E7] dark:border-[#27272A]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Headline & Checklist */}
          <div className="lg:col-span-6 space-y-8 text-center lg:text-left">
            <div className="space-y-3">
              <div className="font-mono text-[11px] uppercase tracking-widest text-[#52525B] dark:text-[#A1A1AA]">
                CREATOR TRUST // VERIFIED STACK
              </div>
              <h2 className="font-display text-2xl sm:text-3xl uppercase tracking-[0.06em] leading-tight text-[#09090B] dark:text-white">
                BUILT FOR CREATORS. TRUSTED BY THOUSANDS.
              </h2>
            </div>

            <div className="space-y-3.5 max-w-md mx-auto lg:mx-0">
              {benefits.map((benefit) => (
                <div key={benefit} className="flex items-center gap-3 text-left">
                  <div className="w-5 h-5 rounded-md bg-[#09090B] text-white dark:bg-white dark:text-[#09090B] flex items-center justify-center shrink-0">
                    <CheckIcon className="w-3 h-3" />
                  </div>
                  <span className="font-sans text-sm font-medium text-[#09090B] dark:text-white">
                    {benefit}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Monochrome Creator Grid */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="relative h-48 rounded-xl overflow-hidden border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B]">
                <Image
                  src="/images/avatars/sneha.jpg"
                  alt="Featured Streamer Sneha"
                  fill
                  className="object-cover grayscale hover:grayscale-0 transition-all duration-300"
                />
                <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-[#09090B]/90 text-white font-mono text-[10px]">
                  10K+ ACTIVE CREATORS
                </div>
              </div>

              <div className="relative h-48 rounded-xl overflow-hidden border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B]">
                <Image
                  src="/images/avatars/rohan.jpg"
                  alt="Streamer Rohan"
                  fill
                  className="object-cover grayscale hover:grayscale-0 transition-all duration-300"
                />
              </div>

              <div className="relative h-48 rounded-xl overflow-hidden border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B]">
                <Image
                  src="/images/creators/casetoo.jpg"
                  alt="Creator Casetoo"
                  fill
                  className="object-cover grayscale hover:grayscale-0 transition-all duration-300"
                />
              </div>

              <div className="relative h-48 rounded-xl overflow-hidden border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B] flex flex-col items-center justify-center gap-3 p-6 text-center">
                <StreamlyBrandLogo size={44} />
                <div className="space-y-1">
                  <div className="font-display text-xs uppercase tracking-[0.14em] text-[#09090B] dark:text-white">
                    STREAMLY STUDIO
                  </div>
                  <div className="font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                    0% PLATFORM COMMISSION
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
