"use client";

import { GamepadIcon, RadioIcon, VideoIcon, UsersIcon, StarIcon, PlayIcon } from "@/components/ui/icons";

export interface WhatIDoCardProps {
  creatorSlug?: string;
}

export function WhatIDoCard({ creatorSlug = "casetoo" }: WhatIDoCardProps) {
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
    <div className="w-full rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <GamepadIcon className="w-4 h-4 text-[#09090B] dark:text-white shrink-0" />
            <h2 className="font-display text-base sm:text-lg uppercase tracking-[0.06em] text-[#09090B] dark:text-white">
              What I Do
            </h2>
          </div>
          <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] mt-0.5">
            Streaming content and community activities.
          </p>
        </div>

        <a
          href={`https://youtube.com/@${creatorSlug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors shrink-0"
        >
          <PlayIcon className="w-2.5 h-2.5" />
          <span>Watch Live</span>
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {features.map((f, i) => {
          const Icon = f.icon;
          return (
            <div
              key={i}
              className="rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A] p-3.5 space-y-1.5"
            >
              <div className="flex items-center gap-2">
                <Icon className="w-4 h-4 text-[#09090B] dark:text-white shrink-0" />
                <h3 className="font-sans font-semibold text-xs sm:text-sm text-[#09090B] dark:text-white">
                  {f.title}
                </h3>
              </div>
              <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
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
