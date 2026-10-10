"use client";

import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Crown,
  Scissors,
  Volume2,
  Sparkles,
  Flame,
} from "lucide-react";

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
    setTimeout(() => setAlertTriggered(false), 2000);
  };

  const incrementGoal = () => {
    setGoalProgress((prev) => (prev >= 100 ? 50 : prev + 5));
  };

  return (
    <section className="relative py-20 sm:py-28 bg-[#FAFAF9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header with Carousel Arrows */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl text-slate-900 tracking-tight">
              Make Your Stream <br className="hidden sm:inline" />
              More <span className="gradient-orange-text">Interactive</span>
            </h2>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrev}
              className="w-10 h-10 rounded-full border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-700 shadow-xs hover:shadow transition-all active:scale-95"
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="w-10 h-10 rounded-full border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-700 shadow-xs hover:shadow transition-all active:scale-95"
              aria-label="Next slide"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 4 Feature Interactive Showcase Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Card 1: Custom Alerts */}
          <div className="bg-white rounded-3xl p-6 border border-slate-150/80 hover:border-orange-200 transition-all duration-300 shadow-card-soft hover:shadow-card-elevated flex flex-col justify-between group">
            {/* Visual Box: Dark Alert Overlay */}
            <div
              onClick={triggerTestAlert}
              className="w-full h-44 rounded-2xl bg-[#12111A] border border-slate-800 p-4 flex flex-col items-center justify-center relative overflow-hidden cursor-pointer group/alert mb-6"
              title="Click to preview alert animation"
            >
              {/* Alert Glow Caustic */}
              <div className="absolute inset-0 bg-gradient-to-t from-orange-500/10 to-transparent pointer-events-none" />

              <div
                className={`flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-4 py-2.5 shadow-lg transition-transform ${
                  alertTriggered ? "scale-105 ring-2 ring-orange-400" : "group-hover/alert:scale-102"
                }`}
              >
                <div className="w-9 h-9 rounded-lg bg-rose-500/20 border border-rose-500/30 flex items-center justify-center">
                  <Heart className="w-5 h-5 text-rose-500 fill-rose-500 animate-pulse" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-medium">New Donation</div>
                  <div className="text-sm font-black text-white">$50</div>
                </div>
              </div>

              <div className="mt-3 text-xs text-orange-200 font-medium italic">
                &quot;Keep going! ❤️&quot;
              </div>

              <div className="absolute bottom-2 text-[9px] text-slate-500 flex items-center gap-1 opacity-60">
                <Volume2 className="w-2.5 h-2.5" />
                <span>Click to test sound</span>
              </div>
            </div>

            {/* Content */}
            <div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">
                Custom Alerts
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed font-normal">
                Beautiful, animated alerts for donations, subs and more.
              </p>
            </div>
          </div>

          {/* Card 2: Goals & Milestones */}
          <div className="bg-white rounded-3xl p-6 border border-slate-150/80 hover:border-orange-200 transition-all duration-300 shadow-card-soft hover:shadow-card-elevated flex flex-col justify-between group">
            {/* Visual Box: Radial Circular Meter */}
            <div
              onClick={incrementGoal}
              className="w-full h-44 rounded-2xl bg-gradient-to-b from-orange-50/50 to-amber-50/30 border border-orange-100 p-4 flex flex-col items-center justify-center relative overflow-hidden cursor-pointer mb-6"
              title="Click to bump goal progress"
            >
              {/* Radial Progress Ring */}
              <div className="relative w-28 h-28 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="#FFEDD5"
                    strokeWidth="8"
                    fill="transparent"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="url(#goalGrad)"
                    strokeWidth="8"
                    strokeDasharray={2 * Math.PI * 40}
                    strokeDashoffset={2 * Math.PI * 40 * (1 - goalProgress / 100)}
                    strokeLinecap="round"
                    fill="transparent"
                    className="transition-all duration-500 ease-out"
                  />
                  <defs>
                    <linearGradient id="goalGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FF5B14" />
                      <stop offset="100%" stopColor="#FFA000" />
                    </linearGradient>
                  </defs>
                </svg>

                {/* Center Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <Crown className="w-4 h-4 text-orange-500 fill-orange-500 mb-0.5" />
                  <span className="text-xl font-extrabold text-slate-900 leading-none">
                    {goalProgress}%
                  </span>
                </div>
              </div>

              <div className="text-[10px] text-orange-700 font-semibold mt-1">
                New Dual PC Setup Goal
              </div>
            </div>

            {/* Content */}
            <div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">
                Goals & Milestones
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed font-normal">
                Set goals and let your community help you achieve them.
              </p>
            </div>
          </div>

          {/* Card 3: Stream Widgets */}
          <div className="bg-white rounded-3xl p-6 border border-slate-150/80 hover:border-orange-200 transition-all duration-300 shadow-card-soft hover:shadow-card-elevated flex flex-col justify-between group">
            {/* Visual Box: Dark Live Chat Mockup */}
            <div className="w-full h-44 rounded-2xl bg-[#100F18] border border-slate-800 p-3.5 flex flex-col justify-end space-y-2 relative overflow-hidden mb-6">
              <div className="absolute top-3 left-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                OBS Chat Overlay
              </div>

              {/* Chat Message 1 */}
              <div className="bg-white/5 rounded-lg px-2.5 py-1.5 border border-white/5 text-[11px] text-slate-200 flex items-center gap-1.5">
                <span className="text-orange-400 font-bold">Aryan:</span>
                <span>This is amazing! 🔥</span>
              </div>

              {/* Chat Message 2 */}
              <div className="bg-white/5 rounded-lg px-2.5 py-1.5 border border-white/5 text-[11px] text-slate-200 flex items-center gap-1.5">
                <span className="text-purple-400 font-bold">Priya:</span>
                <span>Keep going! 💜</span>
              </div>

              {/* Chat Message 3 */}
              <div className="bg-white/10 rounded-lg px-2.5 py-1.5 border border-white/10 text-[11px] text-white font-medium flex items-center gap-1.5 shadow-sm">
                <span className="text-yellow-400 font-bold">Karan:</span>
                <span>INSANE STREAM!</span>
                <Flame className="w-3 h-3 text-orange-500 fill-orange-500" />
              </div>
            </div>

            {/* Content */}
            <div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">
                Stream Widgets
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed font-normal">
                Chat, event list, goal bars, leaderboards and more.
              </p>
            </div>
          </div>

          {/* Card 4: Clip & Highlight */}
          <div className="bg-white rounded-3xl p-6 border border-slate-150/80 hover:border-orange-200 transition-all duration-300 shadow-card-soft hover:shadow-card-elevated flex flex-col justify-between group">
            {/* Visual Box: Video Timeline Scrubber */}
            <div className="w-full h-44 rounded-2xl bg-[#0F1117] border border-slate-800 p-4 flex flex-col justify-between relative overflow-hidden mb-6">
              
              <div className="flex items-center justify-between">
                <div className="text-[10px] text-slate-400 font-mono">00:42:15 / 02:10:00</div>
                <div className="w-6 h-6 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center">
                  <Scissors className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* Timeline Track with Highlight Waveform */}
              <div className="space-y-1.5">
                <div className="h-6 w-full bg-slate-800/80 rounded-lg relative overflow-hidden flex items-center px-1">
                  {/* Waveform Bars */}
                  <div className="flex items-end gap-1 h-4 w-full">
                    {[3, 6, 8, 4, 9, 12, 16, 14, 18, 12, 8, 5, 14, 16, 9, 7, 11, 15, 6].map(
                      (h, i) => (
                        <div
                          key={i}
                          style={{ height: `${h}px` }}
                          className={`w-1 rounded-full ${
                            i >= 6 && i <= 10
                              ? "bg-[#FF5B14]"
                              : "bg-slate-600"
                          }`}
                        />
                      )
                    )}
                  </div>
                  {/* Scrubber needle */}
                  <div className="absolute left-[45%] top-0 bottom-0 w-0.5 bg-white shadow-xs" />
                </div>

                <div className="flex items-center justify-between text-[9px] text-slate-400">
                  <span className="text-[#FF5B14] font-bold">⚡ AI Highlight Detected</span>
                  <span>1080p 60fps</span>
                </div>
              </div>

            </div>

            {/* Content */}
            <div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">
                Clip & Highlight
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed font-normal">
                Automatically create and share your best moments.
              </p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
