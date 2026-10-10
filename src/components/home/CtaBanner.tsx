"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

export function CtaBanner() {
  return (
    <section className="relative py-16 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Dark Metallic Rounded Container */}
        <div className="relative rounded-[36px] bg-gradient-to-r from-[#14121A] via-[#1E1924] to-[#261B16] border border-orange-500/20 p-8 sm:p-14 lg:p-16 text-center text-white overflow-hidden shadow-2xl">
          
          {/* Amber Caustic Glow Highlights */}
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-orange-500/15 rounded-full blur-3xl pointer-events-none -z-0" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -z-0" />

          {/* Foreground Content */}
          <div className="relative z-10 max-w-3xl mx-auto space-y-6">
            
            <div className="text-xs sm:text-sm font-bold uppercase tracking-wider text-orange-400">
              Ready to Take Your Stream to the Next Level?
            </div>

            <h2 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-tight">
              Join Streamly Today.
            </h2>

            <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto font-normal">
              Set up in minutes and start engaging your audience like never before.
            </p>

            {/* Actions & Avatar Proof */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-4">
              
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-gradient-to-r from-[#FF5B14] to-[#FFA000] hover:from-[#FF6B00] hover:to-[#FFB020] text-slate-950 font-extrabold text-sm shadow-orange-glow hover:shadow-orange-glow-lg transition-all transform active:scale-95 group"
              >
                <span>Get Started for Free</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              {/* Creator Avatars */}
              <div className="flex items-center gap-2.5 text-left">
                <div className="flex items-center -space-x-2">
                  <div className="relative w-8 h-8 rounded-full border-2 border-slate-900 overflow-hidden shadow-xs">
                    <Image
                      src="/images/avatars/sneha.jpg"
                      alt="Creator"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="relative w-8 h-8 rounded-full border-2 border-slate-900 overflow-hidden shadow-xs">
                    <Image
                      src="/images/avatars/rohan.jpg"
                      alt="Creator"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="relative w-8 h-8 rounded-full border-2 border-slate-900 overflow-hidden shadow-xs">
                    <Image
                      src="/images/creators/casetoo.jpg"
                      alt="Creator"
                      fill
                      className="object-cover"
                    />
                  </div>
                </div>
                <div className="text-xs text-slate-300 font-medium">
                  <span className="font-bold text-white">2.4K+</span> creators growing
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
