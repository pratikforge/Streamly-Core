"use client";

import React from "react";
import Image from "next/image";
import { Check, Crown, Heart } from "lucide-react";

export function CreatorTrust() {
  const benefits = [
    "No commission fees",
    "Complete creative control",
    "Works with all major platforms",
    "Regular feature updates",
    "Made by creators, for creators",
  ];

  return (
    <section id="creators" className="relative py-20 sm:py-28 bg-[#FAFAF9] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Headline & Checklist */}
          <div className="lg:col-span-6 space-y-8 text-center lg:text-left">
            <div>
              <h2 className="font-display font-extrabold text-4xl sm:text-5xl text-slate-900 tracking-tight leading-[1.15]">
                Built for <span className="gradient-orange-text">Creators.</span> <br />
                Trusted by Thousands.
              </h2>
            </div>

            {/* Checklist */}
            <div className="space-y-4 max-w-md mx-auto lg:mx-0">
              {benefits.map((benefit) => (
                <div key={benefit} className="flex items-center gap-3.5 text-left">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#FF5B14] to-[#FFA000] text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                  <span className="text-base sm:text-lg font-semibold text-slate-800">
                    {benefit}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Visual Mosaic of Streamers */}
          <div className="lg:col-span-6 relative flex items-center justify-center min-h-[420px] sm:min-h-[460px]">
            
            {/* Ambient Radial Glow */}
            <div className="absolute w-[340px] h-[340px] rounded-full bg-orange-400/20 blur-3xl -z-10" />

            {/* Floating Top-Right Heart */}
            <div className="absolute -top-4 right-8 z-30 animate-float-slow">
              <div className="w-12 h-12 rounded-2xl bg-white/90 backdrop-blur-md border border-white shadow-card-elevated flex items-center justify-center">
                <Heart className="w-6 h-6 text-rose-500 fill-rose-500" />
              </div>
            </div>

            {/* Mosaic Composition */}
            <div className="relative w-full max-w-[480px] h-[400px]">
              
              {/* Card 1: Top-Left Male Creator */}
              <div className="absolute top-2 left-6 w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden border-2 border-white shadow-card-elevated z-10 transform -rotate-3 hover:rotate-0 transition-transform">
                <Image
                  src="/images/avatars/rohan.jpg"
                  alt="Streamer Rohan"
                  fill
                  className="object-cover"
                />
              </div>

              {/* Card 2: Center Highlight Female Streamer with Headphones */}
              <div className="absolute top-8 left-1/2 -translate-x-1/2 w-48 h-56 sm:w-56 sm:h-64 rounded-3xl overflow-hidden border-4 border-white shadow-2xl z-20 hover:scale-102 transition-transform">
                <Image
                  src="/images/avatars/sneha.jpg"
                  alt="Featured Streamer Sneha"
                  fill
                  className="object-cover"
                />
                
                {/* Purple Neon Overlay Rim */}
                <div className="absolute inset-0 bg-gradient-to-t from-purple-950/40 via-transparent to-transparent pointer-events-none" />

                {/* Floating 10K+ Badge Attached to Bottom Center */}
                <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-md border border-slate-100 rounded-xl py-2 px-3 shadow-lg flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                    <Crown className="w-3.5 h-3.5 text-orange-600 fill-orange-600" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-slate-900 leading-tight">
                      10K+
                    </div>
                    <div className="text-[9px] text-slate-500 leading-none">
                      Active Creators
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: Bottom-Left Neon Gamer */}
              <div className="absolute bottom-4 left-4 w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden border-2 border-white shadow-card-elevated z-10 transform rotate-6 hover:rotate-0 transition-transform">
                <Image
                  src="/images/creators/casetoo.jpg"
                  alt="Creator Casetoo"
                  fill
                  className="object-cover"
                />
              </div>

              {/* Card 4: Right Pro Streamer with Mic */}
              <div className="absolute bottom-8 right-4 w-32 h-36 sm:w-36 sm:h-44 rounded-3xl overflow-hidden border-2 border-white shadow-card-elevated z-10 transform -rotate-6 hover:rotate-0 transition-transform">
                <Image
                  src="/images/creators/nakul-dhull.png"
                  alt="Creator Nakul"
                  fill
                  className="object-cover"
                />
              </div>

            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
