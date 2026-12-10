"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  LayoutDashboardIcon,
  DollarSignIcon,
  BellIcon,
  SparklesIcon,
  AwardIcon,
  TrendingUpIcon,
  HeartIcon,
} from "@/components/ui/icons";

export function DashboardShowcase() {
  const [activeSidebarItem, setActiveSidebarItem] = useState("Dashboard");

  const sidebarItems = [
    { name: "Dashboard", icon: LayoutDashboardIcon, metric: "₹42,850", sub: "Direct UPI settled this month" },
    { name: "Donations", icon: DollarSignIcon, metric: "148", sub: "Verified instant tip intents" },
    { name: "Alert Box", icon: BellIcon, metric: "< 120ms", sub: "OBS WebSocket dispatch latency" },
    { name: "Widgets", icon: SparklesIcon, metric: "4 Active", sub: "Goals, ticker, chat, QR" },
    { name: "Goals", icon: AwardIcon, metric: "78%", sub: "Studio microphone upgrade" },
    { name: "Analytics", icon: TrendingUpIcon, metric: "2,410", sub: "Peak concurrent viewers" },
  ];

  const activeData =
    sidebarItems.find((item) => item.name === activeSidebarItem) ?? sidebarItems[0];

  return (
    <section
      id="features"
      className="py-20 sm:py-28 bg-white dark:bg-[#09090B]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Copy */}
          <div className="lg:col-span-5 space-y-6 text-center lg:text-left">
            <div className="font-mono text-[11px] uppercase tracking-widest text-[#52525B] dark:text-[#A1A1AA]">
              CREATOR WORKSTATION // STUDIO
            </div>

            <h2 className="font-display text-2xl sm:text-3xl uppercase tracking-[0.06em] leading-tight text-[#09090B] dark:text-white">
              POWERFUL TOOLS FOR EVERY STREAMER.
            </h2>

            <p className="font-sans text-sm sm:text-base text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
              From instant UPI alerts to funding goals, from OBS browser overlays to AI moderation, Streamly consolidates your entire broadcast stack into one crisp interface.
            </p>

            <div className="pt-2">
              <Link
                href="/dashboard"
                className="h-10 px-5 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <span>Explore All Features</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Column: Monochrome Dashboard Mockup */}
          <div className="lg:col-span-7">
            <div className="rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] overflow-hidden">
              {/* Window Header */}
              <div className="px-5 py-3 bg-[#FAFAFA] dark:bg-[#111113] flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D4D4D8] dark:bg-[#3F3F46]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D4D4D8] dark:bg-[#3F3F46]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D4D4D8] dark:bg-[#3F3F46]" />
                </div>
                <div className="font-mono text-[11px] text-[#71717A]">
                  streamly.io/dashboard
                </div>
                <div className="font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                  LIVE
                </div>
              </div>

              {/* Dashboard Layout Body */}
              <div className="flex min-h-[360px]">
                {/* Mock Sidebar */}
                <div className="w-40 sm:w-44 p-3 bg-[#FAFAFA] dark:bg-[#111113] hidden sm:flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#71717A] px-2.5 py-1.5">
                      Navigation
                    </div>
                    {sidebarItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeSidebarItem === item.name;
                      return (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => setActiveSidebarItem(item.name)}
                          className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-xs font-medium transition-colors text-left cursor-pointer ${
                            isActive
                              ? "bg-[#09090B] text-white dark:bg-white dark:text-[#09090B] font-semibold"
                              : "text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#F4F4F5] dark:hover:bg-[#18181B]"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{item.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-3 px-2">
                    <div className="font-sans text-[11px] font-semibold text-[#09090B] dark:text-white">
                      Pro Active
                    </div>
                    <div className="font-mono text-[10px] text-[#71717A]">
                      0% COMMISSION
                    </div>
                  </div>
                </div>

                {/* Mock Main Content Area */}
                <div className="flex-1 p-5 sm:p-6 space-y-6 bg-white dark:bg-[#18181B]">
                  <div className="flex items-center justify-between pb-2">
                    <div>
                      <div className="font-display text-sm uppercase tracking-[0.06em] text-[#09090B] dark:text-white">
                        {activeData.name}
                      </div>
                      <div className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA] mt-0.5">
                        {activeData.sub}
                      </div>
                    </div>
                    <div className="font-mono tabular-nums text-lg font-semibold text-[#09090B] dark:text-white">
                      {activeData.metric}
                    </div>
                  </div>

                  {/* Sample Live Event Row */}
                  <div className="space-y-3">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                      RECENT STREAM EVENT
                    </div>
                    <div className="p-4 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <HeartIcon className="w-4 h-4 text-[#09090B] dark:text-white" />
                        <div>
                          <div className="font-sans text-xs font-semibold text-[#09090B] dark:text-white">
                            Aarav tipped via UPI
                          </div>
                          <div className="font-sans text-[11px] text-[#71717A]">
                            &quot;Clean clutch in round 12&quot;
                          </div>
                        </div>
                      </div>
                      <div className="font-mono tabular-nums text-sm font-semibold text-[#09090B] dark:text-white">
                        ₹500.00
                      </div>
                    </div>
                  </div>

                  {/* Bar Telemetry */}
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-sans text-[#52525B] dark:text-[#A1A1AA]">
                        Monthly Goal Progress
                      </span>
                      <span className="font-mono tabular-nums text-[#09090B] dark:text-white">
                        78%
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] overflow-hidden">
                      <div className="h-full w-[78%] bg-[#09090B] dark:bg-white rounded-full" />
                    </div>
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
