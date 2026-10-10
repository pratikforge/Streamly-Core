"use client";

import React from "react";
import Link from "next/link";
import { Zap, ArrowUpRight } from "lucide-react";

export function IntegrationsBar() {
  const tools = [
    {
      name: "OBS Studio",
      bg: "bg-black text-white",
      icon: (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" fill="currentColor" fillOpacity="0.1" />
          <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 14.93V14a3 3 0 0 1-2-2.82 3 3 0 0 1 .59-1.8L9.8 7.6A6 6 0 0 0 6 13a6 6 0 0 0 7 3.93z" />
        </svg>
      ),
    },
    {
      name: "Streamlabs",
      bg: "bg-[#30C5A0] text-black",
      icon: (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M12 3a9 9 0 0 0-9 9c0 4.14 2.82 7.62 6.69 8.63.45.08.61-.2.61-.43v-1.63c-2.73.59-3.3-1.17-3.3-1.17-.45-1.13-1.09-1.44-1.09-1.44-.89-.61.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.88 1.5 2.3 1.07 2.86.82.09-.64.35-1.07.63-1.32-2.18-.25-4.47-1.09-4.47-4.85 0-1.07.38-1.94 1.02-2.63-.1-.25-.45-1.25.1-2.6 0 0 .83-.26 2.7 1.01.78-.22 1.63-.33 2.47-.33s1.69.11 2.47.33c1.88-1.27 2.71-1.01 2.71-1.01.55 1.35.2 2.35.1 2.6.64.69 1.02 1.56 1.02 2.63 0 3.77-2.3 4.59-4.49 4.84.36.31.68.92.68 1.85v2.74c0 .24.16.52.62.43A9.01 9.01 0 0 0 21 12a9 9 0 0 0-9-9z" />
        </svg>
      ),
    },
    {
      name: "Twitch",
      bg: "bg-[#9146FF] text-white",
      icon: (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
        </svg>
      ),
    },
    {
      name: "YouTube",
      bg: "bg-[#FF0000] text-white",
      icon: (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      ),
    },
    {
      name: "TikTok",
      bg: "bg-black text-white",
      icon: (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.16 1.18 2.09 2.35 2.29.62.13 1.27.09 1.86-.07 1.04-.31 1.84-1.18 2.05-2.23.09-.6.08-1.21.08-1.82V.02Z" />
        </svg>
      ),
    },
    {
      name: "Discord",
      bg: "bg-[#5865F2] text-white",
      icon: (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028z" />
        </svg>
      ),
    },
    {
      name: "Instagram",
      bg: "bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white",
      icon: (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073z" />
        </svg>
      ),
    },
    {
      name: "Kick",
      bg: "bg-[#53FC18] text-black",
      icon: (
        <span className="font-black text-sm tracking-tighter">K</span>
      ),
    },
  ];

  return (
    <section id="integrations" className="relative py-12 bg-white border-y border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF5B14] mb-8">
          <span className="w-2 h-2 rounded-full bg-[#FF5B14]" />
          <span>Works with Your Favourite Tools</span>
        </div>

        {/* Integration Strip */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          
          {/* Icons Carousel Row */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
            {tools.map((t) => (
              <div
                key={t.name}
                className={`w-12 h-12 rounded-2xl ${t.bg} flex items-center justify-center shadow-xs hover:scale-110 transition-transform duration-200 cursor-pointer`}
                title={t.name}
              >
                {t.icon}
              </div>
            ))}

            {/* More dots indicator */}
            <div
              className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 font-bold flex items-center justify-center text-sm shadow-xs hover:bg-slate-200 transition-colors"
              title="More than 20+ plugins"
            >
              •••
            </div>
          </div>

          {/* Right Highlight Box */}
          <Link
            href="/dashboard"
            className="group inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-orange-50/70 hover:bg-orange-100/80 border border-orange-200/80 transition-all shadow-card-soft"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FF5B14] to-[#FFA000] text-white flex items-center justify-center flex-shrink-0 shadow-xs">
              <Zap className="w-4 h-4 fill-white" />
            </div>
            <div className="text-left">
              <div className="text-xs font-extrabold text-slate-900 group-hover:text-[#FF5B14] transition-colors flex items-center gap-1">
                <span>Easy Setup</span>
                <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
              <div className="text-[11px] text-slate-500">Go live in under 2 minutes</div>
            </div>
          </Link>

        </div>

      </div>
    </section>
  );
}
