"use client";

import { LinkIcon, YoutubeIcon, DiscordIcon, TwitchIcon } from "@/components/ui/icons";

export interface MySocialsCardProps {
  creatorSlug?: string;
}

export function MySocialsCard({ creatorSlug = "casetoo" }: MySocialsCardProps) {
  const socials = [
    {
      name: "YouTube",
      action: "Subscribe",
      url: `https://youtube.com/@${creatorSlug}`,
      icon: <YoutubeIcon className="w-4 h-4" />,
    },
    {
      name: "Instagram",
      action: "Follow",
      url: `https://instagram.com/${creatorSlug}`,
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      ),
    },
    {
      name: "Discord",
      action: "Community",
      url: `https://discord.gg/${creatorSlug}`,
      icon: <DiscordIcon className="w-4 h-4" />,
    },
    {
      name: "X (Twitter)",
      action: "Follow",
      url: `https://x.com/${creatorSlug}`,
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      name: "Twitch",
      action: "Follow",
      url: `https://twitch.tv/${creatorSlug}`,
      icon: <TwitchIcon className="w-4 h-4" />,
    },
  ];

  return (
    <div className="w-full rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-5 sm:p-6 space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <LinkIcon className="w-4 h-4 text-[#09090B] dark:text-white shrink-0" />
          <h2 className="font-display text-base sm:text-lg uppercase tracking-[0.06em] text-[#09090B] dark:text-white">
            My Socials
          </h2>
        </div>
        <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] mt-0.5">
          Connect across streaming and social platforms.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {socials.map((s, i) => (
          <a
            key={i}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A] hover:border-[#09090B] dark:hover:border-white p-3 flex flex-col items-center justify-center gap-2 transition-colors group cursor-pointer"
          >
            <div className="text-[#09090B] dark:text-white transition-transform group-hover:scale-105">
              {s.icon}
            </div>
            <div className="text-center">
              <div className="font-sans font-semibold text-xs text-[#09090B] dark:text-white leading-tight">
                {s.name}
              </div>
              <div className="text-[11px] text-[#71717A]">
                {s.action}
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

export default MySocialsCard;
