"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, Play, Volume2, Heart, Zap, ArrowRight, CheckCircle2 } from "lucide-react";

interface WatchDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function WatchDemoModal({ isOpen, onClose }: WatchDemoModalProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [alertActive, setAlertActive] = useState(false);

  if (!isOpen) return null;

  const triggerLiveTest = () => {
    setAlertActive(true);
    setTimeout(() => setAlertActive(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-8">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-4xl bg-[#0F0E17] border border-slate-800 rounded-3xl shadow-2xl overflow-hidden text-white z-10 flex flex-col max-h-[90vh]">
        
        {/* Modal Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#161424]">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#FF5B14] flex items-center justify-center text-white font-bold text-xs">
              ⚡
            </div>
            <div>
              <h3 className="font-display font-extrabold text-sm text-white">
                Streamly Live Demo Walkthrough
              </h3>
              <p className="text-[11px] text-slate-400">
                Interactive real-time preview of the streaming experience
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body / Simulation Player */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Mock OBS Stream Screen */}
          <div className="relative w-full aspect-video rounded-2xl bg-black border border-slate-800 overflow-hidden flex items-center justify-center">
            
            {/* Background Stream Visual */}
            <div className="absolute inset-0 bg-gradient-to-tr from-purple-900/40 via-slate-900/60 to-orange-950/40" />

            {/* Simulated Live Stream Content */}
            <div className="text-center space-y-2 z-0 opacity-40">
              <div className="w-16 h-16 rounded-full bg-white/10 mx-auto flex items-center justify-center">
                <Play className="w-8 h-8 text-white ml-1" />
              </div>
              <div className="text-xs font-mono uppercase tracking-widest text-slate-400">
                Live 1080p 60fps Broadcast Preview
              </div>
            </div>

            {/* Live Interactive OBS Alert Popout Overlay */}
            <div
              className={`absolute top-6 left-1/2 -translate-x-1/2 transition-all duration-300 ${
                alertActive
                  ? "scale-100 opacity-100 translate-y-0"
                  : "scale-90 opacity-90 translate-y-1"
              }`}
            >
              <div className="bg-[#12111D]/90 backdrop-blur-xl border border-orange-500/50 rounded-2xl p-4 shadow-2xl flex items-center gap-4 min-w-[320px] ring-2 ring-orange-500/20">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#FF5B14] to-[#FFA000] flex items-center justify-center shadow-orange-glow">
                  <Heart className="w-6 h-6 text-white fill-white animate-pulse" />
                </div>
                <div>
                  <div className="text-xs text-orange-300 font-semibold uppercase tracking-wider">
                    New Stream Tip!
                  </div>
                  <div className="text-lg font-black text-white">
                    Kabir donated ₹500
                  </div>
                  <div className="text-xs text-slate-300 italic">
                    &quot;INSANE clutch in round 12 bro! Keep grinding! 🔥&quot;
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Stream Bar */}
            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                <span className="font-bold text-white">LIVE</span>
                <span>• 2,410 Viewers</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={triggerLiveTest}
                  className="px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Trigger Alert</span>
                </button>
              </div>
            </div>

          </div>

          {/* 3 Step Quickstart Guide */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
              <div className="text-xs font-bold text-orange-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>1. Instant UPI Link</span>
              </div>
              <p className="text-xs text-slate-400">
                Get your personalized tip page URL that supports Google Pay, PhonePe, and Paytm.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
              <div className="text-xs font-bold text-orange-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>2. 0% Hold Payout</span>
              </div>
              <p className="text-xs text-slate-400">
                100% of tip funds go straight into your bank account. No weekly wait periods.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
              <div className="text-xs font-bold text-orange-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>3. 1-Click OBS Alert</span>
              </div>
              <p className="text-xs text-slate-400">
                Copy your overlay browser source URL and paste directly into OBS or Streamlabs.
              </p>
            </div>

          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-[#161424] flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Ready to test live with your stream?
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
            >
              Close
            </button>
            <Link
              href="/dashboard"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-[#FF5B14] hover:bg-[#EA4A05] text-white text-xs font-bold flex items-center gap-1.5 shadow-orange-glow transition-all"
            >
              <span>Go to Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
