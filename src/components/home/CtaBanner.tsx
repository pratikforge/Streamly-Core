"use client";

import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";

export function CtaBanner() {
  return (
    <section className="py-16 sm:py-24 bg-white dark:bg-[#09090B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl bg-[#09090B] dark:bg-[#18181B] border border-[#27272A] p-8 sm:p-14 text-center text-white">
          <div className="max-w-2xl mx-auto space-y-5">
            <div className="font-mono text-[11px] uppercase tracking-widest text-[#A1A1AA]">
              READY TO LAUNCH // 0% PAYOUT DELAY
            </div>

            <h2 className="font-display text-2xl sm:text-3xl uppercase tracking-[0.06em] text-white">
              JOIN STREAMLY TODAY.
            </h2>

            <p className="font-sans text-sm text-[#A1A1AA] max-w-lg mx-auto leading-relaxed">
              Configure your direct UPI tipping page and OBS browser source overlays in minutes.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/dashboard"
                className="h-10 px-6 rounded-lg bg-white text-[#09090B] hover:bg-[#E4E4E7] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <span>Open Creator Studio</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
              <Link
                href="/about"
                className="h-10 px-6 rounded-lg border border-[#3F3F46] text-white hover:bg-[#27272A] text-xs font-semibold inline-flex items-center transition-colors"
              >
                Read Architecture
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
