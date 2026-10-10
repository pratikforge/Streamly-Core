"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Play, Heart, BarChart3, Crown } from "lucide-react";

interface HeroProps {
  onWatchDemo: () => void;
}

export function Hero({ onWatchDemo }: HeroProps) {
  return (
    <section id="hero" className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
      {/* Warm Ambient Glow Background */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] ambient-hero-glow pointer-events-none -z-10" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[900px] h-[400px] bg-gradient-to-b from-orange-500/5 via-amber-500/3 to-transparent blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Copy & CTAs */}
          <div className="lg:col-span-6 space-y-6 sm:space-y-8 text-center lg:text-left">
            
            {/* Eyebrow Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100/70 border border-orange-200/80 text-orange-700 text-xs font-semibold tracking-wide shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF5B14] animate-pulse" />
              <span>All-in-one Creator Platform</span>
            </div>

            {/* Main Headline */}
            <h1 className="font-display font-extrabold text-5xl sm:text-6xl md:text-7xl tracking-tight text-slate-900 leading-[1.05]">
              Stream. <br />
              Support. <br />
              <span className="gradient-orange-text">Grow.</span>
            </h1>

            {/* Subheading */}
            <p className="text-base sm:text-lg text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              Everything you need to engage your audience, receive support, and build your creator career — in one powerful platform.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-slate-900 hover:bg-black text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all transform active:scale-95 group"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <button
                type="button"
                onClick={onWatchDemo}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-sm font-semibold shadow-xs hover:shadow transition-all group"
              >
                <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-orange-50 group-hover:text-[#FF5B14] transition-colors">
                  <Play className="w-3 h-3 fill-current ml-0.5" />
                </div>
                <span>Watch Demo</span>
              </button>
            </div>

            {/* Streaming Platform Icons */}
            <div className="pt-6 border-t border-slate-200/60 max-w-lg mx-auto lg:mx-0">
              <div className="flex items-center justify-center lg:justify-start gap-6 text-slate-400">
                
                {/* YouTube */}
                <div className="hover:text-red-500 transition-colors" title="YouTube">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                </div>

                {/* Twitch */}
                <div className="hover:text-purple-600 transition-colors" title="Twitch">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z"/>
                  </svg>
                </div>

                {/* TikTok */}
                <div className="hover:text-black transition-colors" title="TikTok">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.16 1.18 2.09 2.35 2.29.62.13 1.27.09 1.86-.07 1.04-.31 1.84-1.18 2.05-2.23.09-.6.08-1.21.08-1.82V.02Z"/>
                  </svg>
                </div>

                {/* Discord */}
                <div className="hover:text-indigo-600 transition-colors" title="Discord">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
                  </svg>
                </div>

                {/* Instagram */}
                <div className="hover:text-pink-600 transition-colors" title="Instagram">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </div>

                {/* Kick */}
                <div className="hover:text-emerald-500 transition-colors font-bold text-xs" title="Kick">
                  <span className="px-1.5 py-0.5 rounded border border-current font-black">K</span>
                </div>

              </div>
            </div>

          </div>

          {/* Right Column: 3D Glowing Glass Prism & Floating Badges */}
          <div className="lg:col-span-6 relative flex items-center justify-center min-h-[460px] sm:min-h-[520px]">
            
            {/* Ambient Radial Backlight */}
            <div className="absolute w-[360px] h-[360px] rounded-full bg-gradient-to-tr from-orange-400/25 via-amber-300/30 to-rose-400/20 blur-3xl -z-10 animate-pulse-subtle" />

            {/* Central 3D Glass Prism Sculpture */}
            <div className="relative w-[300px] h-[320px] sm:w-[380px] sm:h-[400px] flex items-center justify-center">
              
              {/* Outer Glowing Glass Triangle / Prism Facet 1 */}
              <div 
                className="absolute inset-0 rounded-[48px] bg-gradient-to-br from-white/70 via-orange-100/30 to-orange-500/15 backdrop-blur-xl border border-white/80 shadow-[0_30px_70px_rgba(255,91,20,0.18)] transform rotate-[-8deg] hover:rotate-[-5deg] transition-transform duration-700"
                style={{
                  clipPath: "polygon(50% 0%, 100% 70%, 15% 100%)",
                }}
              />

              {/* Inner Glowing Caustic Prism Facet 2 */}
              <div 
                className="absolute inset-4 rounded-[40px] bg-gradient-to-tl from-white/90 via-amber-200/40 to-orange-400/30 backdrop-blur-2xl border border-white shadow-[inset_0_0_35px_rgba(255,255,255,0.8)] transform rotate-[12deg]"
                style={{
                  clipPath: "polygon(50% 5%, 95% 65%, 20% 95%)",
                }}
              />

              {/* Facet Reflection Highlight */}
              <div 
                className="absolute w-3/4 h-3/4 bg-gradient-to-tr from-white/60 to-transparent blur-[1px] transform -rotate-12 pointer-events-none"
                style={{
                  clipPath: "polygon(50% 15%, 85% 75%, 35% 85%)",
                }}
              />

              {/* Internal Refraction Warm Glow */}
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#FF5B14] to-[#FFA000] blur-xl opacity-70 animate-pulse-subtle" />

              {/* Floating Element 1: Red Heart in Glass Cube (Top-Left) */}
              <div className="absolute -top-4 -left-4 sm:top-2 sm:left-4 animate-float-slow z-20">
                <div className="w-14 h-14 rounded-2xl bg-white/80 backdrop-blur-md border border-white shadow-card-elevated flex items-center justify-center">
                  <div className="w-9 h-9 rounded-xl bg-rose-50 flex items-center justify-center shadow-xs">
                    <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                  </div>
                </div>
              </div>

              {/* Floating Element 2: Bar Chart in Glass Cube (Top-Right) */}
              <div className="absolute top-0 -right-2 sm:top-6 sm:right-6 animate-float z-20">
                <div className="w-14 h-14 rounded-2xl bg-white/80 backdrop-blur-md border border-white shadow-card-elevated flex items-center justify-center">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center shadow-xs">
                    <BarChart3 className="w-5 h-5 text-amber-600" />
                  </div>
                </div>
              </div>

              {/* Floating Element 3: Golden Crown in Glass Cube (Middle-Right) */}
              <div className="absolute top-1/2 -right-6 sm:right-0 -translate-y-1/2 animate-float-reverse z-20">
                <div className="w-12 h-12 rounded-2xl bg-white/80 backdrop-blur-md border border-white shadow-card-elevated flex items-center justify-center">
                  <div className="w-8 h-8 rounded-xl bg-orange-50 flex items-center justify-center shadow-xs">
                    <Crown className="w-4 h-4 text-orange-500 fill-orange-500" />
                  </div>
                </div>
              </div>

              {/* Floating Element 4: Floating Heart Glass Badge (Middle-Center) */}
              <div className="absolute bottom-16 left-6 animate-float z-20">
                <div className="w-12 h-12 rounded-2xl bg-white/85 backdrop-blur-md border border-white shadow-card-elevated flex items-center justify-center">
                  <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                </div>
              </div>

              {/* Floating Social Proof Card (Bottom-Right) */}
              <div className="absolute -bottom-6 -right-2 sm:bottom-0 sm:right-2 z-30 animate-float">
                <div className="bg-white/95 backdrop-blur-xl border border-slate-100 rounded-2xl p-4 shadow-card-elevated space-y-2.5 max-w-[210px]">
                  
                  {/* Badge Row */}
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                      <Crown className="w-3.5 h-3.5 text-orange-600 fill-orange-600" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900 leading-none">
                        2.4K
                      </div>
                      <div className="text-[10px] text-slate-500 leading-tight">
                        Creators Already Growing
                      </div>
                    </div>
                  </div>

                  {/* Avatar Stack */}
                  <div className="flex items-center -space-x-2 pt-1">
                    <div className="relative w-7 h-7 rounded-full border-2 border-white overflow-hidden shadow-xs bg-slate-200">
                      <Image
                        src="/images/avatars/sneha.jpg"
                        alt="Sneha"
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="relative w-7 h-7 rounded-full border-2 border-white overflow-hidden shadow-xs bg-slate-300">
                      <Image
                        src="/images/avatars/rohan.jpg"
                        alt="Rohan"
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="relative w-7 h-7 rounded-full border-2 border-white overflow-hidden shadow-xs bg-slate-400">
                      <Image
                        src="/images/creators/casetoo.jpg"
                        alt="Casetoo"
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="w-7 h-7 rounded-full border-2 border-white bg-slate-900 text-white flex items-center justify-center text-[10px] font-bold shadow-xs">
                      +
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
