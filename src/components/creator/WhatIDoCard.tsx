"use client";

import { GamepadIcon, RadioIcon, VideoIcon, UsersIcon, StarIcon, PlayIcon } from "@/components/ui/icons";

export function WhatIDoCard() {
  const features = [
    {
      icon: RadioIcon,
      title: "Live Streaming",
      description: "Daily live streams with high-energy gameplay and fun interactions.",
    },
    {
      icon: VideoIcon,
      title: "Video Content",
      description: "Highlights, montages, gameplay videos and special content.",
    },
    {
      icon: UsersIcon,
      title: "Community",
      description: "Custom rooms, events and an active supportive community.",
    },
    {
      icon: StarIcon,
      title: "Variety Games",
      description: "From competitive to casual, exploring new titles with viewers.",
    },
  ];

  return (
    <div className="w-full rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6 space-y-4 shadow-xs">
      {/* Header with Title and Watch Live CTA Button */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <GamepadIcon className="w-4 h-4 text-indigo-600 dark:text-zinc-300" />
            <h2 className="font-display font-extrabold text-lg sm:text-xl text-zinc-900 dark:text-zinc-100 tracking-tight">
              What I Do
            </h2>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Streaming content and community activities.
          </p>
        </div>

        <a
          href="https://youtube.com/@casetoo"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-bold transition-all shadow-xs shrink-0"
        >
          <PlayIcon className="w-2.5 h-2.5" />
          <span>Watch Live</span>
        </a>
      </div>

      {/* 2x2 Feature Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {features.map((f, i) => {
          const Icon = f.icon;
          return (
            <div
              key={i}
              className="rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 p-3.5 space-y-2 shadow-xs"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-zinc-100 dark:bg-zinc-700 flex items-center justify-center shrink-0">
                  <Icon className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-300" />
                </div>
                <h3 className="font-display font-bold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100">
                  {f.title}
                </h3>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed font-normal">
                {f.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default WhatIDoCard;
