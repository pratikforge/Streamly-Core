"use client";

import React from "react";
import { ZapIcon, QrCodeIcon, ShieldCheckIcon } from "@/components/ui/icons";

interface TipPreset {
  amount: number;
  label: string;
}

export interface TipCardProps {
  creatorName?: string;
  selectedAmount: number;
  customAmount: string;
  donorName: string;
  isAnonymous: boolean;
  message: string;
  isProcessing: boolean;
  onSelectPreset: (amt: number) => void;
  onCustomAmountChange: (amt: string) => void;
  onDonorNameChange: (name: string) => void;
  onAnonymousChange: (anon: boolean) => void;
  onMessageChange: (msg: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

const PRESETS: TipPreset[] = [
  { amount: 49, label: "Community" },
  { amount: 99, label: "Supporter" },
  { amount: 199, label: "Power Tip" },
  { amount: 499, label: "Super Fan" },
];

export function TipCard({
  creatorName = "Creator",
  selectedAmount,
  customAmount,
  donorName,
  isAnonymous,
  message,
  isProcessing,
  onSelectPreset,
  onCustomAmountChange,
  onDonorNameChange,
  onAnonymousChange,
  onMessageChange,
  onSubmit,
}: TipCardProps) {
  const effectiveAmount = customAmount ? Number(customAmount) : selectedAmount;
  const isCustomActive = Boolean(customAmount);

  return (
    <div className="w-full rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6 space-y-5 shadow-xs">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <ZapIcon className="w-5 h-5 text-amber-500 shrink-0" />
          <h2 className="font-display font-extrabold text-lg sm:text-xl text-zinc-900 dark:text-zinc-100 tracking-tight">
            Send a Tip to {creatorName}
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1 font-medium">
          Direct UPI settlement with ₹0 platform commission.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        {/* Preset Tip Buttons */}
        <div>
          <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-2.5">
            Select Tip Amount
          </label>
          <div className="grid grid-cols-4 gap-2">
            {PRESETS.map((preset) => {
              const isSelected = !isCustomActive && selectedAmount === preset.amount;
              return (
                <button
                  key={preset.amount}
                  type="button"
                  onClick={() => onSelectPreset(preset.amount)}
                  className={`py-3 px-1.5 sm:px-2 rounded-xl text-center transition-all flex flex-col items-center justify-center gap-1 border cursor-pointer ${
                    isSelected
                      ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100 shadow-xs"
                      : "bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400"
                  }`}
                >
                  <span className="font-mono font-extrabold text-sm sm:text-base leading-none">
                    ₹{preset.amount}
                  </span>
                  <span
                    className={`text-[10px] sm:text-[11px] leading-tight truncate max-w-full ${
                      isSelected
                        ? "text-zinc-200 dark:text-zinc-700 font-semibold"
                        : "text-zinc-500 dark:text-zinc-400"
                    }`}
                  >
                    {preset.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Custom Amount Input */}
          <div className="relative mt-2.5">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-zinc-400 pointer-events-none">
              ₹
            </span>
            <input
              type="number"
              placeholder="Enter custom amount (min ₹10)"
              value={customAmount}
              onChange={(e) => onCustomAmountChange(e.target.value)}
              min="10"
              max="100000"
              className={`w-full pl-8 pr-4 py-2.5 rounded-xl bg-white dark:bg-zinc-800 border text-zinc-900 dark:text-zinc-100 text-xs sm:text-sm placeholder:text-zinc-400 focus:outline-none transition-colors ${
                isCustomActive
                  ? "border-indigo-600 shadow-xs"
                  : "border-zinc-200 dark:border-zinc-700 focus:border-indigo-600"
              }`}
            />
          </div>
        </div>

        {/* Supporter Information */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="donorName" className="font-bold text-zinc-700 dark:text-zinc-300">
              Your Name
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => onAnonymousChange(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-zinc-300 dark:border-zinc-600 text-indigo-600 focus:ring-0 cursor-pointer"
              />
              <span className="text-[11px]">Tip as Anonymous Fan</span>
            </label>
          </div>
          <input
            id="donorName"
            type="text"
            placeholder="e.g. Supporter Name"
            disabled={isAnonymous}
            value={isAnonymous ? "" : donorName}
            onChange={(e) => onDonorNameChange(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-xs sm:text-sm placeholder:text-zinc-400 focus:outline-none focus:border-indigo-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>

        {/* Message for Stream & Hinglish TTS */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="streamMessage" className="font-bold text-zinc-700 dark:text-zinc-300">
              Message for Stream
            </label>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-zinc-300">
              <ZapIcon className="w-3 h-3 text-amber-500" />
              <span>Hinglish TTS Active</span>
            </span>
          </div>
          <div className="relative">
            <textarea
              id="streamMessage"
              rows={3}
              placeholder="Drop your message here..."
              value={message}
              onChange={(e) => onMessageChange(e.target.value)}
              maxLength={200}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-xs sm:text-sm placeholder:text-zinc-400 focus:outline-none focus:border-indigo-600 transition-colors resize-none pb-6"
            />
            <span className="absolute right-3 bottom-2 text-[10px] text-zinc-400 font-mono">
              {message.length}/200
            </span>
          </div>
        </div>

        {/* Primary CTA: Generate QR Code */}
        <button
          type="submit"
          disabled={isProcessing || !effectiveAmount || effectiveAmount < 10}
          className="w-full py-3.5 sm:py-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 font-display font-extrabold text-sm sm:text-base tracking-wide transition-all flex items-center justify-center gap-2.5 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-xs"
        >
          <QrCodeIcon className="w-5 h-5 text-white dark:text-zinc-900" />
          <span>
            {isProcessing ? "Preparing QR Code..." : "Generate QR Code"}
          </span>
        </button>

        {/* Direct UPI Guarantee Badge */}
        <p className="text-[11px] text-center text-zinc-500 dark:text-zinc-400 flex items-center justify-center gap-1.5 pt-1">
          <ShieldCheckIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>0% Platform Commission • Direct Instant Bank Deposit</span>
        </p>
      </form>
    </div>
  );
}

export default TipCard;
