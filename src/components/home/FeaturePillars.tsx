"use client";

import React from "react";
import Link from "next/link";
import { Heart, Bell, LayoutGrid, BarChart2, ArrowUpRight } from "lucide-react";

export function FeaturePillars() {
  const pillars = [
    {
      id: "donations",
      icon: Heart,
      iconColor: "text-rose-500 fill-rose-500",
      bgColor: "bg-rose-50",
      title: "Donations & Tips",
      description: "Let your fans support you directly.",
      href: "/dashboard",
    },
    {
      id: "alerts",
      icon: Bell,
      iconColor: "text-amber-500 fill-amber-500",
      bgColor: "bg-amber-50",
      title: "Live Alerts",
      description: "Customize beautiful, real-time alerts.",
      href: "/dashboard",
    },
    {
      id: "widgets",
      icon: LayoutGrid,
      iconColor: "text-sky-500",
      bgColor: "bg-sky-50",
      title: "Stream Widgets",
      description: "Chat, goals, overlays and more.",
      href: "/dashboard",
    },
    {
      id: "analytics",
      icon: BarChart2,
      iconColor: "text-orange-500",
      bgColor: "bg-orange-50",
      title: "Analytics",
      description: "Understand and grow your community.",
      href: "/dashboard",
    },
  ];

  return (
    <section className="relative py-8 sm:py-12 -mt-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Link
                key={pillar.id}
                href={pillar.href}
                className="group relative bg-white hover:bg-slate-50/80 rounded-3xl p-6 border border-slate-150/80 hover:border-orange-200 transition-all duration-300 shadow-card-soft hover:shadow-card-elevated flex flex-col justify-between"
              >
                <div>
                  {/* Icon Header */}
                  <div
                    className={`w-12 h-12 rounded-2xl ${pillar.bgColor} flex items-center justify-center mb-6 group-hover:scale-105 transition-transform duration-300`}
                  >
                    <Icon className={`w-6 h-6 ${pillar.iconColor}`} />
                  </div>

                  {/* Title & Description */}
                  <h3 className="font-display font-bold text-lg text-slate-900 mb-2 group-hover:text-slate-950">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed font-normal">
                    {pillar.description}
                  </p>
                </div>

                {/* Bottom Arrow Indicator */}
                <div className="mt-8 flex justify-end">
                  <div className="w-8 h-8 rounded-full border border-slate-200/80 group-hover:border-orange-500/30 group-hover:bg-orange-50/50 flex items-center justify-center transition-all duration-300">
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#FF5B14] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
