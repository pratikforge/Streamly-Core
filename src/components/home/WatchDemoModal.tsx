"use client";

import { useState } from "react";
import Link from "next/link";
import {
  XIcon,
  PlayIcon,
  VolumeIcon,
  HeartIcon,
  ArrowRightIcon,
  CheckCircleIcon,
} from "@/components/ui/icons";

interface WatchDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function WatchDemoModal({ isOpen, onClose }: WatchDemoModalProps) {
  const [alertActive, setAlertActive] = useState(false);

  if (!isOpen) return null;

  const triggerLiveTest = () => {
    setAlertActive(true);
    setTimeout(() => setAlertActive(false), 2200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-8">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-4xl bg-white dark:bg-[#111113] border border-[#E4E4E7] dark:border-[#27272A] rounded-xl overflow-hidden text-[#09090B] dark:text-white z-10 flex flex-col max-h-[90vh]">
        {/* Modal Top Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#FAFAFA] dark:bg-[#18181B]">
          <div>
            <h3 className="font-display text-xs uppercase tracking-[0.08em] text-[#09090B] dark:text-white">
              STREAMLY LIVE DEMO WALKTHROUGH
            </h3>
            <p className="font-sans text-[11px] text-[#52525B] dark:text-[#A1A1AA] mt-0.5">
              Interactive real-time preview of OBS overlay dispatch
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#09090B] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <XIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body / Simulation Player */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Mock OBS Stream Screen */}
          <div className="relative w-full aspect-video rounded-lg bg-[#09090B] overflow-hidden flex items-center justify-center">
            {/* Simulated Live Stream Content */}
            <div className="text-center space-y-2 opacity-60">
              <div className="w-14 h-14 rounded-full bg-[#18181B] mx-auto flex items-center justify-center">
                <PlayIcon className="w-6 h-6 text-white ml-0.5" />
              </div>
              <div className="font-mono text-[11px] uppercase tracking-widest text-[#A1A1AA]">
                LIVE 1080P 60FPS BROADCAST PREVIEW
              </div>
            </div>

            {/* Live Interactive OBS Alert Popout Overlay */}
            <div
              className={`absolute top-6 left-1/2 -translate-x-1/2 transition-all duration-300 ${
                alertActive ? "scale-100 opacity-100" : "scale-95 opacity-90"
              }`}
            >
              <div className="bg-[#18181B] border border-[#3F3F46] rounded-lg p-4 flex items-center gap-4 min-w-[300px]">
                <HeartIcon className="w-5 h-5 text-white shrink-0" />
                <div>
                  <div className="font-mono text-[10px] text-[#A1A1AA] uppercase tracking-wider">
                    NEW STREAM TIP
                  </div>
                  <div className="font-mono tabular-nums text-base font-semibold text-white">
                    Kabir donated ₹500
                  </div>
                  <div className="font-sans text-xs text-[#A1A1AA]">
                    &quot;Clean clutch in round 12!&quot;
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Stream Bar */}
            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-[#A1A1AA]">
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <span className="w-2 h-2 rounded-full bg-white" />
                <span className="font-semibold text-white">LIVE</span>
                <span>// 2,410 VIEWERS</span>
              </div>
              <button
                type="button"
                onClick={triggerLiveTest}
                className="h-8 px-3 rounded-lg bg-white text-[#09090B] hover:bg-[#E4E4E7] font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <VolumeIcon className="w-3.5 h-3.5" />
                <span>Trigger Alert</span>
              </button>
            </div>
          </div>

          {/* 3 Step Quickstart Guide */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-[#FAFAFA] dark:bg-[#18181B] space-y-1.5">
              <div className="font-sans text-xs font-semibold text-[#09090B] dark:text-white flex items-center gap-1.5">
                <CheckCircleIcon className="w-4 h-4" />
                <span>1. Instant UPI Link</span>
              </div>
              <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA]">
                Share your tip URL supporting GPay, PhonePe, and Paytm.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-[#FAFAFA] dark:bg-[#18181B] space-y-1.5">
              <div className="font-sans text-xs font-semibold text-[#09090B] dark:text-white flex items-center gap-1.5">
                <CheckCircleIcon className="w-4 h-4" />
                <span>2. 0% Hold Payout</span>
              </div>
              <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA]">
                100% of tip funds settle directly into your bank account.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-[#FAFAFA] dark:bg-[#18181B] space-y-1.5">
              <div className="font-sans text-xs font-semibold text-[#09090B] dark:text-white flex items-center gap-1.5">
                <CheckCircleIcon className="w-4 h-4" />
                <span>3. OBS Overlay Sync</span>
              </div>
              <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA]">
                Add one browser source URL to OBS Studio and go live.
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-[#FAFAFA] dark:bg-[#18181B] flex items-center justify-between">
          <span className="font-mono text-[11px] text-[#71717A]">
            NO CREDIT CARD REQUIRED
          </span>
          <Link
            href="/dashboard"
            onClick={onClose}
            className="h-9 px-4 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <span>Open Creator Studio</span>
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
