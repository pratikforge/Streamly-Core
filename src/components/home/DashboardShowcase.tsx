"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Radio,
  Users,
  DollarSign,
  Heart,
  TrendingUp,
  LayoutDashboard,
  BellRing,
  Award,
  Sparkles,
} from "lucide-react";

export function DashboardShowcase() {
  const [activeSidebarItem, setActiveSidebarItem] = useState("Dashboard");

  const sidebarItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Donations", icon: DollarSign },
    { name: "Alert Box", icon: BellRing },
    { name: "Widgets", icon: Sparkles },
    { name: "Goals", icon: Award },
    { name: "Analytics", icon: TrendingUp },
  ];

  return (
    <section id="features" className="relative py-20 sm:py-28 overflow-hidden bg-gradient-to-b from-transparent via-orange-500/[0.02] to-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Copy */}
          <div className="lg:col-span-5 space-y-6 text-center lg:text-left">
            
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF5B14]">
              <span className="w-2 h-2 rounded-full bg-[#FF5B14]" />
              <span>Everything a Creator Needs</span>
            </div>

            {/* Headline */}
            <h2 className="font-display font-extrabold text-4xl sm:text-5xl text-slate-900 tracking-tight leading-[1.1]">
              Powerful Tools <br />
              for Every Streamer
            </h2>

            {/* Description */}
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
              From alerts to goals, from overlays to analytics — Streamly gives you all the tools to create a more interactive and professional streaming experience.
            </p>

            {/* CTA Button */}
            <div className="pt-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-slate-900 hover:bg-black text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all transform active:scale-95 group"
              >
                <span>Explore All Features</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

          </div>

          {/* Right Column: Isometric 3D Dashboard Mockup */}
          <div className="lg:col-span-7 relative">
            
            {/* Floating Top-Right Alert Popout */}
            <div className="absolute -top-6 -right-2 sm:-top-8 sm:right-6 z-30 animate-float">
              <div className="bg-white/95 backdrop-blur-xl border border-slate-100 rounded-2xl p-3.5 sm:p-4 shadow-card-elevated flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center flex-shrink-0">
                  <Heart className="w-5 h-5 text-rose-500 fill-rose-500 animate-pulse" />
                </div>
                <div>
                  <div className="text-xs text-slate-500 font-medium">
                    Aarav donated
                  </div>
                  <div className="text-base font-extrabold text-slate-900">
                    $50
                  </div>
                </div>
              </div>
            </div>

            {/* Main Angled Mockup Canvas */}
            <div className="relative rounded-3xl bg-white border border-slate-200/80 shadow-2xl overflow-hidden transform lg:rotate-1 lg:hover:rotate-0 transition-transform duration-500">
              
              {/* Window Header */}
              <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400" />
                </div>
                <div className="text-[11px] font-medium text-slate-400 font-mono">
                  streamly.io/dashboard/live
                </div>
                <div className="w-10" />
              </div>

              {/* Dashboard Layout Body */}
              <div className="flex min-h-[380px] sm:min-h-[420px]">
                
                {/* Mock Sidebar */}
                <div className="w-36 sm:w-44 border-r border-slate-100 p-3 sm:p-4 bg-slate-50/40 flex flex-col justify-between hidden sm:flex">
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase font-bold text-slate-400 px-2 py-1">
                      Menu
                    </div>
                    {sidebarItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeSidebarItem === item.name;
                      return (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => setActiveSidebarItem(item.name)}
                          className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors text-left ${
                            isActive
                              ? "bg-slate-900 text-white"
                              : "text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{item.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-2.5 rounded-xl bg-orange-50 border border-orange-100 text-center">
                    <div className="text-[10px] text-orange-800 font-bold">Pro Active</div>
                    <div className="text-[9px] text-orange-600">0% Commission</div>
                  </div>
                </div>

                {/* Mock Main Content Area */}
                <div className="flex-1 p-4 sm:p-6 space-y-5 bg-white">
                  
                  {/* Top Header & Live Indicator */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-display font-extrabold text-base sm:text-lg text-slate-900">
                          Live Stream
                        </h4>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-200">
                          <Radio className="w-2.5 h-2.5 animate-pulse" />
                          LIVE
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">Valorant Tournament Finals</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-100 text-xs font-bold text-slate-700">
                        <Users className="w-3.5 h-3.5 text-slate-500" />
                        <span>2.4K</span>
                      </div>
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-100 text-xs font-bold text-emerald-700">
                        <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                        <span>$320</span>
                      </div>
                    </div>
                  </div>

                  {/* Revenue / Viewership Area Chart Mockup */}
                  <div className="p-4 rounded-2xl bg-gradient-to-b from-orange-50/40 to-transparent border border-orange-100/60 relative overflow-hidden">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-700">Earnings Velocity</span>
                      <span className="text-xs font-bold text-[#FF5B14]">+38% vs yesterday</span>
                    </div>

                    {/* SVG Bezier Line Graph */}
                    <div className="h-28 w-full relative">
                      <svg
                        className="w-full h-full overflow-visible"
                        viewBox="0 0 300 80"
                        preserveAspectRatio="none"
                      >
                        <defs>
                          <linearGradient id="streamGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#FF5B14" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="#FF5B14" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M0,60 Q40,50 80,35 T160,45 T240,15 T300,5 L300,80 L0,80 Z"
                          fill="url(#streamGrad)"
                        />
                        <path
                          d="M0,60 Q40,50 80,35 T160,45 T240,15 T300,5"
                          fill="none"
                          stroke="#FF5B14"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                        {/* Data Points */}
                        <circle cx="80" cy="35" r="4" fill="#FF5B14" stroke="#FFFFFF" strokeWidth="2" />
                        <circle cx="240" cy="15" r="4" fill="#FF5B14" stroke="#FFFFFF" strokeWidth="2" />
                        <circle cx="300" cy="5" r="4" fill="#FF5B14" stroke="#FFFFFF" strokeWidth="2" />
                      </svg>
                    </div>
                  </div>

                  {/* Bottom Activity Event Cards */}
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-400 font-medium">New Follower</div>
                      <div className="text-xs font-bold text-slate-900 truncate">priya_23</div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-400 font-medium">New Subscription</div>
                      <div className="text-xs font-bold text-slate-900 truncate">Rohit</div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-orange-50/70 border border-orange-100">
                      <div className="text-[10px] text-orange-600 font-medium">Mega Donation</div>
                      <div className="text-xs font-extrabold text-[#FF5B14]">$100</div>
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
