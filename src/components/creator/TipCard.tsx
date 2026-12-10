"use client";

import { useState, type FormEvent } from "react";
import { ZapIcon, QrCodeIcon, ShieldCheckIcon, ShieldAlertIcon } from "@/components/ui/icons";

export interface TipCardProps {
  creatorName?: string;
  creatorSlug?: string;
  selectedAmount: number;
  customAmount: string;
  donorName: string;
  isAnonymous: boolean;
  message: string;
  isProcessing: boolean;
  presets?: number[];
  moderationEnabled?: boolean;
  onSelectPreset: (amt: number) => void;
  onCustomAmountChange: (amt: string) => void;
  onDonorNameChange: (name: string) => void;
  onAnonymousChange: (anon: boolean) => void;
  onMessageChange: (msg: string) => void;
  onSubmit: (e: FormEvent, moderatedMessage?: string) => void | Promise<void>;
}

const DEFAULT_PRESETS = [49, 99, 199, 499];
const PRESET_LABELS = ["Community", "Supporter", "Power Tip", "Super Fan"];

export function TipCard({
  creatorName = "Creator",
  creatorSlug = "casetoo",
  selectedAmount,
  customAmount,
  donorName,
  isAnonymous,
  message,
  isProcessing,
  presets = DEFAULT_PRESETS,
  moderationEnabled = true,
  onSelectPreset,
  onCustomAmountChange,
  onDonorNameChange,
  onAnonymousChange,
  onMessageChange,
  onSubmit,
}: TipCardProps) {
  const [isModerating, setIsModerating] = useState(false);
  const [moderationFeedback, setModerationFeedback] = useState<{
    type: "censor" | "block";
    text: string;
  } | null>(null);

  const effectiveAmount = customAmount ? Number(customAmount) : selectedAmount;
  const isCustomActive = Boolean(customAmount);

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!effectiveAmount || effectiveAmount < 10) return;

    setModerationFeedback(null);

    if (moderationEnabled && message.trim().length > 0) {
      setIsModerating(true);
      try {
        const res = await fetch("/api/moderation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: message.trim(),
            sender: isAnonymous ? "Anonymous Fan" : donorName || "Fan",
            channel: creatorSlug,
            source: "tip_message",
          }),
        });

        if (res.ok) {
          const payload = await res.json();
          const result = payload?.data ?? payload?.result ?? payload;
          const action = String(result?.action ?? "allow").toLowerCase();
          const sanitized = String(
            result?.censoredText ?? result?.sanitizedText ?? message
          );

          if (action === "block") {
            setModerationFeedback({
              type: "block",
              text:
                result?.reason ||
                "Message blocked by Chat Guard policy. Remove prohibited terms to continue.",
            });
            setIsModerating(false);
            return;
          }

          if (action === "censor" || action === "hold") {
            onMessageChange(sanitized);
            setModerationFeedback({
              type: "censor",
              text:
                action === "hold"
                  ? "Message flagged for creator review and sanitized in-place."
                  : "Sensitive terms censored in-place by Chat Guard.",
            });
            setIsModerating(false);
            await onSubmit(e, sanitized);
            return;
          }
        }
      } catch {
        // Proceed gracefully if moderation endpoint is unreachable
      } finally {
        setIsModerating(false);
      }
    }

    await onSubmit(e, message);
  };

  return (
    <div className="w-full rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-5 sm:p-6 space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <ZapIcon className="w-4 h-4 text-[#09090B] dark:text-white shrink-0" />
          <h2 className="font-display text-base sm:text-lg uppercase tracking-[0.06em] text-[#09090B] dark:text-white">
            Send a Tip to {creatorName}
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A1A1AA] mt-1">
          Direct UPI settlement with ₹0 platform commission.
        </p>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#09090B] dark:text-white mb-2">
            Select Tip Amount
          </label>
          <div className="grid grid-cols-4 gap-2">
            {presets.map((amount, idx) => {
              const isSelected = !isCustomActive && selectedAmount === amount;
              return (
                <button
                  key={`${amount}-${idx}`}
                  type="button"
                  onClick={() => onSelectPreset(amount)}
                  className={`py-2.5 px-1.5 rounded-lg text-center transition-colors flex flex-col items-center justify-center gap-0.5 border cursor-pointer ${
                    isSelected
                      ? "bg-[#09090B] border-[#09090B] text-white dark:bg-white dark:border-white dark:text-[#09090B]"
                      : "bg-white border-[#E4E4E7] text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:bg-[#27272A] dark:hover:text-white"
                  }`}
                >
                  <span className="font-mono tabular-nums font-bold text-sm leading-none">
                    ₹{amount}
                  </span>
                  <span
                    className={`text-[10px] leading-tight truncate max-w-full ${
                      isSelected
                        ? "text-zinc-300 dark:text-[#52525B] font-medium"
                        : "text-[#71717A]"
                    }`}
                  >
                    {PRESET_LABELS[idx] || "Tip"}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative mt-2.5">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-[#71717A] pointer-events-none">
              ₹
            </span>
            <input
              type="number"
              placeholder="Enter custom amount (min ₹10)"
              value={customAmount}
              onChange={(e) => onCustomAmountChange(e.target.value)}
              min="10"
              max="100000"
              className="w-full h-9 pl-7 pr-3 rounded-lg bg-white border border-[#E4E4E7] text-[#09090B] placeholder:text-[#71717A] focus:border-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:focus:border-white text-xs font-mono tabular-nums focus:outline-none transition-colors"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="donorName" className="font-semibold text-[#09090B] dark:text-white">
              Your Name
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white transition-colors">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => onAnonymousChange(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-[#E4E4E7] dark:border-[#27272A] accent-[#09090B] dark:accent-white cursor-pointer"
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
            className="w-full h-9 px-3 rounded-lg bg-white border border-[#E4E4E7] text-[#09090B] placeholder:text-[#71717A] focus:border-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:focus:border-white text-xs focus:outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="streamMessage" className="font-semibold text-[#09090B] dark:text-white">
              Message for Stream
            </label>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
              <ShieldCheckIcon className="w-3 h-3 text-[#09090B] dark:text-white" />
              <span>{moderationEnabled ? "Chat Guard Active" : "TTS Ready"}</span>
            </span>
          </div>
          <div className="relative">
            <textarea
              id="streamMessage"
              rows={3}
              placeholder="Drop your message here..."
              value={message}
              onChange={(e) => {
                onMessageChange(e.target.value);
                if (moderationFeedback) setModerationFeedback(null);
              }}
              maxLength={200}
              className={`w-full px-3 py-2.5 rounded-lg bg-white dark:bg-[#09090B] border text-[#09090B] dark:text-white text-xs placeholder:text-[#71717A] focus:outline-none transition-colors resize-none pb-6 ${
                moderationFeedback
                  ? "border-[#DC2626] dark:border-[#EF4444]"
                  : "border-[#E4E4E7] dark:border-[#27272A] focus:border-[#09090B] dark:focus:border-white"
              }`}
            />
            <span className="absolute right-3 bottom-2 text-[10px] text-[#71717A] font-mono tabular-nums">
              {message.length}/200
            </span>
          </div>

          {moderationFeedback && (
            <div
              role="alert"
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] border border-[#DC2626] dark:border-[#EF4444] text-[#DC2626] dark:text-[#EF4444] text-xs font-medium"
            >
              <ShieldAlertIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{moderationFeedback.text}</span>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={isProcessing || isModerating || !effectiveAmount || effectiveAmount < 10}
          className="w-full h-10 px-4 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <QrCodeIcon className="w-4 h-4 shrink-0" />
          <span>
            {isModerating
              ? "Screening Message..."
              : isProcessing
              ? "Preparing QR Code..."
              : "Generate QR Code"}
          </span>
        </button>

        <p className="text-[11px] text-center text-[#71717A] flex items-center justify-center gap-1.5 pt-0.5">
          <ShieldCheckIcon className="w-3.5 h-3.5 text-[#09090B] dark:text-white shrink-0" />
          <span>0% Platform Commission / Direct Instant Bank Deposit</span>
        </p>
      </form>
    </div>
  );
}

export default TipCard;
