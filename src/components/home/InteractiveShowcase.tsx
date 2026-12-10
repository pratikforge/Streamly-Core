"use client";

import { useState } from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
  ScissorsIcon,
  VolumeIcon,
  ShieldCheckIcon,
} from "@/components/ui/icons";

export function InteractiveShowcase() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [goalProgress, setGoalProgress] = useState(75);
  const [alertTriggered, setAlertTriggered] = useState(false);

  const handlePrev = () => {
    setActiveSlide((prev) => (prev > 0 ? prev - 1 : 3));
  };

  const handleNext = () => {
    setActiveSlide((prev) => (prev < 3 ? prev + 1 : 0));
  };

  const triggerTestAlert = () => {
    setAlertTriggered(true);
    setTimeout(() => setAlertTriggered(false), 1800);
  };

  const incrementGoal = () => {
    setGoalProgress((prev) => (prev >= 100 ? 50 : prev + 5));
  };

  const radius = 38;
  const circumference = 2 * Math.PI * radius;

  return (
    <section className="py-20 sm:py-28 bg-[#FAFAFA] dark:bg-[#111113]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div className="space-y-2">
            <div className="font-mono text-[11px] uppercase tracking-widest text-[#52525B] dark:text-[#A1A1AA]">
              INTERACTIVE MODULES // {String(activeSlide + 1).padStart(2, "0")} / 04
            </div>
            <h2 className="font-display text-2xl sm:text-3xl uppercase tracking-[0.06em] text-[#09090B] dark:text-white">
              MAKE YOUR STREAM MORE INTERACTIVE.
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              className="w-9 h-9 rounded-lg border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] flex items-center justify-center text-[#09090B] dark:text-white transition-colors cursor-pointer"
              aria-label="Previous slide"
            >
              <ChevronLeftIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="w-9 h-9 rounded-lg border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] flex items-center justify-center text-[#09090B] dark:text-white transition-colors cursor-pointer"
              aria-label="Next slide"
            >
              <ChevronRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 4 Interactive Module Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: Custom Alerts */}
          <div
            className={`bg-white dark:bg-[#18181B] rounded-xl p-5 border transition-colors flex flex-col justify-between ${
              activeSlide === 0
                ? "border-[#09090B] dark:border-white"
                : "border-[#E4E4E7] dark:border-[#27272A]"
            }`}
          >
            <button
              type="button"
              onClick={triggerTestAlert}
              className="w-full h-40 rounded-lg bg-[#09090B] text-white p-4 flex flex-col items-center justify-center relative cursor-pointer mb-5 text-left"
              title="Click to preview alert"
            >
              <div
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-colors ${
                  alertTriggered ? "bg-[#27272A]" : "bg-[#18181B]"
                }`}
              >
                <HeartIcon className="w-4 h-4 text-white shrink-0" />
                <div>
                  <div className="font-mono text-[10px] text-[#A1A1AA]">NEW TIP</div>
                  <div className="font-mono tabular-nums text-sm font-semibold text-white">
                    ₹500.00
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1.5 font-mono text-[10px] text-[#A1A1AA]">
                <VolumeIcon className="w-3 h-3" />
                <span>{alertTriggered ? "ALERT DISPATCHED" : "CLICK TO TEST"}</span>
              </div>
            </button>

            <div>
              <h3 className="font-display text-xs uppercase tracking-[0.06em] text-[#09090B] dark:text-white mb-1.5">
                CUSTOM ALERTS
              </h3>
              <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                Crisp OBS browser source alerts for donations and milestones.
              </p>
            </div>
          </div>

          {/* Card 2: Goals & Milestones */}
          <div
            className={`bg-white dark:bg-[#18181B] rounded-xl p-5 border transition-colors flex flex-col justify-between ${
              activeSlide === 1
                ? "border-[#09090B] dark:border-white"
                : "border-[#E4E4E7] dark:border-[#27272A]"
            }`}
          >
            <button
              type="button"
              onClick={incrementGoal}
              className="w-full h-40 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] p-4 flex flex-col items-center justify-center cursor-pointer mb-5"
              title="Click to increment goal"
            >
              <div className="relative w-24 h-24 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    className="stroke-[#E4E4E7] dark:stroke-[#27272A]"
                    strokeWidth="6"
                    fill="transparent"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    className="stroke-[#09090B] dark:stroke-white transition-all duration-300"
                    strokeWidth="6"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - goalProgress / 100)}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>
                <span className="absolute font-mono tabular-nums text-sm font-semibold text-[#09090B] dark:text-white">
                  {goalProgress}%
                </span>
              </div>
              <span className="mt-2 font-mono text-[10px] text-[#71717A]">
                CLICK TO BUMP
              </span>
            </button>

            <div>
              <h3 className="font-display text-xs uppercase tracking-[0.06em] text-[#09090B] dark:text-white mb-1.5">
                GOALS &amp; MILESTONES
              </h3>
              <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                Live progress bars synchronized with incoming UPI settlements.
              </p>
            </div>
          </div>

          {/* Card 3: Auto Clipping */}
          <div
            className={`bg-white dark:bg-[#18181B] rounded-xl p-5 border transition-colors flex flex-col justify-between ${
              activeSlide === 2
                ? "border-[#09090B] dark:border-white"
                : "border-[#E4E4E7] dark:border-[#27272A]"
            }`}
          >
            <div className="w-full h-40 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] p-4 flex flex-col justify-between mb-5">
              <div className="flex items-center justify-between">
                <ScissorsIcon className="w-4 h-4 text-[#09090B] dark:text-white" />
                <span className="font-mono text-[10px] text-[#71717A]">9:16 VERTICAL</span>
              </div>
              <div className="space-y-1.5">
                <div className="font-mono tabular-nums text-xs text-[#09090B] dark:text-white">
                  00:14:22 - 00:14:52
                </div>
                <div className="font-sans text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                  Kinetic captions + 3-Act score 94/100
                </div>
              </div>
              <div className="w-full h-1 bg-[#E4E4E7] dark:bg-[#27272A] rounded-full overflow-hidden">
                <div className="w-4/5 h-full bg-[#09090B] dark:bg-white" />
              </div>
            </div>

            <div>
              <h3 className="font-display text-xs uppercase tracking-[0.06em] text-[#09090B] dark:text-white mb-1.5">
                AUTO CLIPPING
              </h3>
              <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                Capture hype peaks and export vertical shorts with word captions.
              </p>
            </div>
          </div>

          {/* Card 4: AI Chat Guard */}
          <div
            className={`bg-white dark:bg-[#18181B] rounded-xl p-5 border transition-colors flex flex-col justify-between ${
              activeSlide === 3
                ? "border-[#09090B] dark:border-white"
                : "border-[#E4E4E7] dark:border-[#27272A]"
            }`}
          >
            <div className="w-full h-40 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] p-4 flex flex-col justify-between mb-5">
              <div className="flex items-center justify-between">
                <ShieldCheckIcon className="w-4 h-4 text-[#09090B] dark:text-white" />
                <span className="font-mono text-[10px] text-[#71717A]">FILTER ACTIVE</span>
              </div>
              <div className="space-y-1.5 font-mono text-[11px]">
                <div className="text-[#52525B] dark:text-[#A1A1AA]">
                  [PASS] &quot;GGs bro, keep grinding&quot;
                </div>
                <div className="text-[#DC2626] dark:text-[#EF4444]">
                  [MASK] &quot;Call me at [REDACTED]&quot;
                </div>
              </div>
              <div className="font-mono text-[10px] text-[#71717A]">
                LATENCY: 4MS
              </div>
            </div>

            <div>
              <h3 className="font-display text-xs uppercase tracking-[0.06em] text-[#09090B] dark:text-white mb-1.5">
                AI CHAT GUARD
              </h3>
              <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                Censor PII, spam links, and toxicity before alerts hit your screen.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
