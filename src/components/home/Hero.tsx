"use client";

import Link from "next/link";
import { StreamlyBrandLogo } from "@/components/brand/StreamlyBrandLogo";
import { ArrowRightIcon, PlayIcon, ShieldCheckIcon, ZapIcon, RadioIcon } from "@/components/ui/icons";

interface HeroProps {
  onWatchDemo: () => void;
}

export function Hero({ onWatchDemo }: HeroProps) {
  return (
    <section
      id="hero"
      className="relative pt-28 pb-16 sm:pt-36 sm:pb-24 bg-white dark:bg-[#09090B]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Editorial Copy & CTAs */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="font-mono text-[11px] uppercase tracking-widest text-[#52525B] dark:text-[#A1A1AA]">
              CREATOR MONETIZATION // 0% PAYOUT DELAY
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl uppercase tracking-[0.06em] leading-[1.12] text-[#09090B] dark:text-white">
              STREAM.
              <br />
              SUPPORT.
              <br />
              GROW.
            </h1>

            <p className="font-sans text-base text-[#52525B] dark:text-[#A1A1AA] max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Direct UPI tipping, hardware-accelerated OBS overlays, AI chat moderation, and automated highlight clipping in one high-contrast creator workstation.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
              <Link
                href="/dashboard"
                className="h-10 px-5 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <span>Open Creator Studio</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={onWatchDemo}
                className="h-10 px-5 rounded-lg bg-white hover:bg-[#F4F4F5] border border-[#E4E4E7] text-[#09090B] dark:bg-[#18181B] dark:hover:bg-[#27272A] dark:border-[#27272A] dark:text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <PlayIcon className="w-3.5 h-3.5" />
                <span>Watch Live Demo</span>
              </button>
            </div>

            {/* Key Architectural Specs */}
            <div className="pt-6 border-t border-[#E4E4E7] dark:border-[#27272A] grid grid-cols-3 gap-4 max-w-lg mx-auto lg:mx-0">
              <div>
                <div className="font-mono tabular-nums text-lg font-semibold text-[#09090B] dark:text-white">
                  0.0%
                </div>
                <div className="font-sans text-[11px] uppercase tracking-wider text-[#71717A]">
                  Platform Fee
                </div>
              </div>
              <div>
                <div className="font-mono tabular-nums text-lg font-semibold text-[#09090B] dark:text-white">
                  &lt; 120ms
                </div>
                <div className="font-sans text-[11px] uppercase tracking-wider text-[#71717A]">
                  OBS Alert Sync
                </div>
              </div>
              <div>
                <div className="font-mono tabular-nums text-lg font-semibold text-[#09090B] dark:text-white">
                  2.4K+
                </div>
                <div className="font-sans text-[11px] uppercase tracking-wider text-[#71717A]">
                  Active Creators
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Flat Monochrome Workstation Preview */}
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#111113] overflow-hidden">
              <div className="px-6 py-4 flex items-center justify-between bg-[#FAFAFA] dark:bg-[#111113]">
                <StreamlyBrandLogo size={24} showText />
                <span className="font-mono text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                  UPI_DIRECT // V3.0
                </span>
              </div>

              <div className="p-6 bg-white dark:bg-[#18181B] flex flex-col sm:flex-row items-center gap-6">
                <div className="shrink-0 p-3">
                  <StreamlyBrandLogo size={64} />
                </div>

                <div className="flex-1 space-y-3 w-full">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs uppercase tracking-[0.08em] text-[#09090B] dark:text-white">
                      INSTANT SETTLEMENT
                    </span>
                    <span className="font-mono text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                      ACTIVE
                    </span>
                  </div>
                  <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                    Every viewer tip settles directly to your UPI VPA with zero intermediary wallet hold.
                  </p>
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div>
                      <div className="font-sans text-[10px] uppercase tracking-wider text-[#71717A]">
                        Sample Tip
                      </div>
                      <div className="font-mono tabular-nums text-sm font-semibold text-[#09090B] dark:text-white">
                        ₹500.00
                      </div>
                    </div>
                    <div>
                      <div className="font-sans text-[10px] uppercase tracking-wider text-[#71717A]">
                        Creator Net
                      </div>
                      <div className="font-mono tabular-nums text-sm font-semibold text-[#09090B] dark:text-white">
                        ₹500.00
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-px bg-[#E4E4E7] dark:bg-[#27272A]">
                <div className="p-4 bg-[#FAFAFA] dark:bg-[#111113] space-y-1">
                  <ZapIcon className="w-4 h-4 text-[#09090B] dark:text-white" />
                  <div className="font-sans text-xs font-semibold text-[#09090B] dark:text-white">
                    Direct UPI
                  </div>
                  <div className="font-sans text-[11px] text-[#71717A]">
                    GPay, PhonePe, Paytm
                  </div>
                </div>
                <div className="p-4 bg-[#FAFAFA] dark:bg-[#111113] space-y-1">
                  <RadioIcon className="w-4 h-4 text-[#09090B] dark:text-white" />
                  <div className="font-sans text-xs font-semibold text-[#09090B] dark:text-white">
                    OBS Overlay
                  </div>
                  <div className="font-sans text-[11px] text-[#71717A]">
                    1080p60 Browser Source
                  </div>
                </div>
                <div className="p-4 bg-[#FAFAFA] dark:bg-[#111113] space-y-1">
                  <ShieldCheckIcon className="w-4 h-4 text-[#09090B] dark:text-white" />
                  <div className="font-sans text-xs font-semibold text-[#09090B] dark:text-white">
                    Chat Guard
                  </div>
                  <div className="font-sans text-[11px] text-[#71717A]">
                    AI Toxicity Filter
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
