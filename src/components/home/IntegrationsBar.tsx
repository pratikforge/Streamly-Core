"use client";

import Link from "next/link";
import { ZapIcon, ArrowUpRightIcon, YoutubeIcon, TwitchIcon, DiscordIcon, MonitorIcon } from "@/components/ui/icons";

export function IntegrationsBar() {
  const tools = [
    { name: "OBS Studio", icon: <MonitorIcon className="w-4 h-4" /> },
    { name: "YouTube Live", icon: <YoutubeIcon className="w-4 h-4" /> },
    { name: "Twitch", icon: <TwitchIcon className="w-4 h-4" /> },
    { name: "Discord", icon: <DiscordIcon className="w-4 h-4" /> },
    { name: "Kick", icon: <span className="font-display text-xs">K</span> },
  ];

  return (
    <section
      id="integrations"
      className="py-12 bg-white dark:bg-[#09090B] border-b border-[#E4E4E7] dark:border-[#27272A]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="font-mono text-[11px] uppercase tracking-widest text-[#52525B] dark:text-[#A1A1AA] mb-6">
          INTEGRATIONS // WORKS WITH YOUR BROADCAST STACK
        </div>

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-3">
            {tools.map((t) => (
              <div
                key={t.name}
                className="h-10 px-4 rounded-lg bg-[#FAFAFA] dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] text-[#09090B] dark:text-white flex items-center gap-2.5 text-xs font-medium"
              >
                {t.icon}
                <span className="font-sans">{t.name}</span>
              </div>
            ))}
          </div>

          <Link
            href="/dashboard"
            className="group inline-flex items-center gap-3 px-4 py-2.5 rounded-lg bg-[#FAFAFA] dark:bg-[#18181B] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] border border-[#E4E4E7] dark:border-[#27272A] transition-colors"
          >
            <ZapIcon className="w-4 h-4 text-[#09090B] dark:text-white shrink-0" />
            <div className="text-left">
              <div className="font-sans text-xs font-semibold text-[#09090B] dark:text-white flex items-center gap-1">
                <span>Quick Setup</span>
                <ArrowUpRightIcon className="w-3.5 h-3.5" />
              </div>
              <div className="font-sans text-[11px] text-[#71717A]">
                Connect OBS in under 2 minutes
              </div>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
