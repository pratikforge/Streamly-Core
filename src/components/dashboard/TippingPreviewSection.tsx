"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import type { TippingPreviewConfig } from "@/types/caadpContracts";
import {
  MonitorIcon,
  SmartphoneIcon,
  CopyIcon,
  CheckIcon,
  ExternalLinkIcon,
  ShieldCheckIcon,
  SlidersIcon,
} from "@/components/ui/icons";
import { CreatorHero } from "@/components/creator/CreatorHero";
import { CreatorStats } from "@/components/creator/CreatorStats";
import { FundingGoal } from "@/components/creator/FundingGoal";
import { TrustIndicators } from "@/components/creator/TrustIndicators";
import { SupportersList, type SupporterItem } from "@/components/creator/SupportersList";
import { TipCard } from "@/components/creator/TipCard";
import { LiveChat } from "@/components/creator/LiveChat";
import { QRPaymentModal } from "@/components/creator/QRPaymentModal";
import { formatINR } from "@/lib/utils";

export interface TippingPreviewInputConfig extends Partial<TippingPreviewConfig> {
  creatorDisplayName?: string;
  creatorUpiVpa?: string;
  goalTitle?: string;
  goalTarget?: number;
  goalCurrent?: number;
}

export interface TippingPreviewSectionProps {
  config?: TippingPreviewInputConfig;
  onNotify?: (msg: string) => void;
}

interface PreviewTransactionData {
  transactionId: string;
  amount: number;
  creatorSlug: string;
  creatorUpiId: string;
  upiUri?: string;
}

export function TippingPreviewSection({
  config,
  onNotify,
}: TippingPreviewSectionProps) {
  const [displayName, setDisplayName] = useState<string>(
    config?.creatorDisplayName ?? config?.creatorName ?? "Casetoo"
  );
  const [slug, setSlug] = useState<string>(config?.creatorSlug ?? "casetoo");
  const [upiVpa, setUpiVpa] = useState<string>(
    config?.creatorUpiVpa ?? config?.upiVpa ?? "casetoo@okhdfcbank"
  );
  const [goalTitle, setGoalTitle] = useState<string>(
    config?.goalTitle ?? "4K Dual PC Streaming Setup"
  );
  const [goalTarget, setGoalTarget] = useState<number>(config?.goalTarget ?? 150000);
  const [goalCurrent, setGoalCurrent] = useState<number>(config?.goalCurrent ?? 0);
  const [presetsText, setPresetsText] = useState<string>("49, 99, 199, 499");
  const [moderationEnabled, setModerationEnabled] = useState<boolean>(
    config?.moderationMode ? config.moderationMode !== "off" : true
  );

  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);

  // Interactive preview tipping state
  const parsedPresets = presetsText
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n) && n >= 10)
    .slice(0, 4);
  const activePresets = parsedPresets.length > 0 ? parsedPresets : [49, 99, 199, 499];

  const [selectedAmount, setSelectedAmount] = useState<number>(
    config?.amountINR ?? activePresets[1] ?? activePresets[0]
  );
  const [customAmount, setCustomAmount] = useState<string>("");
  const [donorName, setDonorName] = useState<string>(config?.tipperName ?? "");
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [message, setMessage] = useState<string>(config?.message ?? "");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [showQrModal, setShowQrModal] = useState<boolean>(false);
  const [paymentSuccess, setPaymentSuccess] = useState<boolean>(false);
  const [transactionData, setTransactionData] = useState<PreviewTransactionData | null>(null);
  const [recentSupporters, setRecentSupporters] = useState<SupporterItem[]>([]);

  const cleanSlug = (slug || "casetoo").toLowerCase().replace(/[^a-z0-9-_]/g, "") || "casetoo";
  const tipPath = `/tip/${cleanSlug}`;
  const fullTipUrl =
    typeof window !== "undefined" ? `${window.location.origin}${tipPath}` : tipPath;

  const amountToPay = customAmount ? Number(customAmount) : selectedAmount;

  const handleCopyTipUrl = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(fullTipUrl);
    }
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
    if (onNotify) onNotify(`Copied ${tipPath}`);
  };

  const handleGenerateQR = async (e: FormEvent, moderatedMessage?: string) => {
    e.preventDefault();
    if (!amountToPay || amountToPay < 10) return;

    const finalMessage = moderatedMessage !== undefined ? moderatedMessage : message;
    setIsProcessing(true);

    try {
      const res = await fetch("/api/tipping/create-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorSlug: cleanSlug,
          amount: amountToPay,
          donorName: isAnonymous ? "Anonymous Fan" : donorName || "Fan",
          isAnonymous,
          message: finalMessage || "",
          paymentRoute: "UPI_INTENT",
        }),
      });

      const data = await res.json();
      if (data?.success && data?.data) {
        setTransactionData({
          ...data.data,
          creatorUpiId: upiVpa || data.data.creatorUpiId,
        });
      } else {
        setTransactionData({
          transactionId: `txn_${Date.now()}_preview`,
          amount: amountToPay,
          creatorSlug: cleanSlug,
          creatorUpiId: upiVpa || `${cleanSlug}@okhdfcbank`,
        });
      }
    } catch {
      setTransactionData({
        transactionId: `txn_${Date.now()}_preview`,
        amount: amountToPay,
        creatorSlug: cleanSlug,
        creatorUpiId: upiVpa || `${cleanSlug}@okhdfcbank`,
      });
    } finally {
      setIsProcessing(false);
      setShowQrModal(true);
    }
  };

  const handlePaymentConfirmed = () => {
    setShowQrModal(false);
    setPaymentSuccess(true);
    setGoalCurrent((prev) => prev + amountToPay);
    setRecentSupporters((prev) => [
      {
        id: `preview_${Date.now()}`,
        rank: 1,
        name: isAnonymous ? "Anonymous Fan" : donorName || "Supporter",
        message: message || "Preview tip confirmed",
        amount: amountToPay,
        timeAgo: "Just now",
      },
      ...prev.slice(0, 4),
    ]);
    if (onNotify) onNotify("Preview tip confirmed");
  };

  const previewTipCard = paymentSuccess ? (
    <div className="w-full rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-5 text-center space-y-3">
      <div className="w-10 h-10 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#09090B] dark:border-white text-[#09090B] dark:text-white flex items-center justify-center mx-auto">
        <CheckIcon className="w-5 h-5" />
      </div>
      <h3 className="font-display text-sm uppercase tracking-[0.06em] text-[#09090B] dark:text-white">
        Tip Transferred Directly
      </h3>
      <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
        <span className="font-mono tabular-nums font-semibold text-[#09090B] dark:text-white">
          {formatINR(amountToPay)}
        </span>{" "}
        settled to <span className="font-mono">{upiVpa}</span>
      </p>
      <button
        type="button"
        onClick={() => {
          setPaymentSuccess(false);
          setMessage("");
        }}
        className="w-full h-9 px-4 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors cursor-pointer"
      >
        Send Another Tip
      </button>
    </div>
  ) : (
    <TipCard
      creatorName={displayName || "Creator"}
      creatorSlug={cleanSlug}
      selectedAmount={selectedAmount}
      customAmount={customAmount}
      donorName={donorName}
      isAnonymous={isAnonymous}
      message={message}
      isProcessing={isProcessing}
      presets={activePresets}
      moderationEnabled={moderationEnabled}
      onSelectPreset={(amt) => {
        setSelectedAmount(amt);
        setCustomAmount("");
      }}
      onCustomAmountChange={setCustomAmount}
      onDonorNameChange={setDonorName}
      onAnonymousChange={setIsAnonymous}
      onMessageChange={setMessage}
      onSubmit={handleGenerateQR}
    />
  );

  return (
    <div className="space-y-6">
      {/* Top Toolbar: URL, Open Audience Page, Viewport Switcher */}
      <div className="rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <SlidersIcon className="w-4 h-4 text-[#09090B] dark:text-white shrink-0" />
            <h2 className="font-display text-base uppercase tracking-[0.06em] text-[#09090B] dark:text-white">
              Audience Tipping Preview
            </h2>
          </div>
          <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
            Test live configuration, UPI QR checkout, and Chat Guard moderation before sharing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Copyable /tip/[slug] URL */}
          <div className="flex items-center h-9 px-3 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A] gap-2">
            <span className="font-mono text-xs text-[#09090B] dark:text-white truncate max-w-[180px]">
              {tipPath}
            </span>
            <button
              type="button"
              onClick={handleCopyTipUrl}
              aria-label="Copy tipping URL"
              className="text-xs font-semibold text-[#52525B] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white flex items-center gap-1 cursor-pointer"
            >
              {copiedUrl ? (
                <>
                  <CheckIcon className="w-3.5 h-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <CopyIcon className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          {/* Open Audience Page Link */}
          <Link
            href={`/creator/${cleanSlug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 px-4 rounded-lg bg-white hover:bg-[#F4F4F5] border border-[#E4E4E7] text-[#09090B] dark:bg-[#09090B] dark:hover:bg-[#27272A] dark:border-[#27272A] dark:text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <span>Open Audience Page</span>
            <ExternalLinkIcon className="w-3.5 h-3.5" />
          </Link>

          {/* Desktop / Mobile (390px) Viewport Switcher */}
          <div
            role="group"
            aria-label="Viewport switcher"
            className="inline-flex items-center rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A] p-0.5"
          >
            <button
              type="button"
              onClick={() => setViewport("desktop")}
              aria-pressed={viewport === "desktop"}
              className={`h-8 px-3 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewport === "desktop"
                  ? "bg-[#09090B] text-white dark:bg-white dark:text-[#09090B]"
                  : "text-[#52525B] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white"
              }`}
            >
              <MonitorIcon className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setViewport("mobile")}
              aria-pressed={viewport === "mobile"}
              className={`h-8 px-3 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewport === "mobile"
                  ? "bg-[#09090B] text-white dark:bg-white dark:text-[#09090B]"
                  : "text-[#52525B] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white"
              }`}
            >
              <SmartphoneIcon className="w-3.5 h-3.5" />
              <span>Mobile (390px)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Editable Configuration Controls */}
      <div className="rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-[#E4E4E7] dark:border-[#27272A] pb-3">
          <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#71717A]">
            Live Page Controls
          </h3>
          <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#09090B] dark:text-white">
            <input
              type="checkbox"
              checked={moderationEnabled}
              onChange={(e) => setModerationEnabled(e.target.checked)}
              className="w-3.5 h-3.5 accent-[#09090B] dark:accent-white cursor-pointer"
            />
            <ShieldCheckIcon className="w-3.5 h-3.5" />
            <span>AI Chat Guard Moderation</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <div className="space-y-1">
            <label htmlFor="preview-display-name" className="block text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
              Display Name
            </label>
            <input
              id="preview-display-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-white border border-[#E4E4E7] text-[#09090B] focus:border-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:focus:border-white text-xs focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="preview-slug" className="block text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
              Creator Slug
            </label>
            <input
              id="preview-slug"
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-white border border-[#E4E4E7] text-[#09090B] focus:border-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:focus:border-white text-xs font-mono focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="preview-upi-vpa" className="block text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
              UPI VPA
            </label>
            <input
              id="preview-upi-vpa"
              type="text"
              value={upiVpa}
              onChange={(e) => setUpiVpa(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-white border border-[#E4E4E7] text-[#09090B] focus:border-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:focus:border-white text-xs font-mono focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="preview-goal-title" className="block text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
              Goal Title
            </label>
            <input
              id="preview-goal-title"
              type="text"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-white border border-[#E4E4E7] text-[#09090B] focus:border-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:focus:border-white text-xs focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="preview-goal-target" className="block text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
              Goal Target (INR)
            </label>
            <input
              id="preview-goal-target"
              type="number"
              min="100"
              value={goalTarget}
              onChange={(e) => setGoalTarget(Number(e.target.value) || 0)}
              className="w-full h-9 px-3 rounded-lg bg-white border border-[#E4E4E7] text-[#09090B] focus:border-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:focus:border-white text-xs font-mono tabular-nums focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="preview-presets" className="block text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
              Preset Amounts (INR)
            </label>
            <input
              id="preview-presets"
              type="text"
              value={presetsText}
              onChange={(e) => setPresetsText(e.target.value)}
              placeholder="49, 99, 199, 499"
              className="w-full h-9 px-3 rounded-lg bg-white border border-[#E4E4E7] text-[#09090B] focus:border-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:focus:border-white text-xs font-mono tabular-nums focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div
        data-testid="tipping-preview-frame"
        data-viewport={viewport}
        className={
          viewport === "mobile"
            ? "w-[390px] max-w-full mx-auto rounded-xl border border-[#D4D4D8] dark:border-[#3F3F46] bg-white dark:bg-[#09090B] p-3.5 space-y-4 transition-all"
            : "w-full rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#09090B] p-4 sm:p-6 transition-all"
        }
      >
        {viewport === "mobile" ? (
          <div className="flex flex-col space-y-4">
            <CreatorHero creatorName={displayName || "Creator"} />
            <CreatorStats />
            <FundingGoal
              title={goalTitle}
              currentAmount={goalCurrent}
              targetAmount={goalTarget}
            />
            {previewTipCard}
            <TrustIndicators />
            <SupportersList recentSupporters={recentSupporters} topSupporters={[]} />
            <LiveChat creatorSlug={cleanSlug} moderationEnabled={moderationEnabled} />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 space-y-4">
              <CreatorHero creatorName={displayName || "Creator"} />
              <CreatorStats />
              <FundingGoal
                title={goalTitle}
                currentAmount={goalCurrent}
                targetAmount={goalTarget}
              />
              <TrustIndicators />
              <SupportersList recentSupporters={recentSupporters} topSupporters={[]} />
            </div>
            <div className="lg:col-span-5 space-y-4">
              {previewTipCard}
              <LiveChat creatorSlug={cleanSlug} moderationEnabled={moderationEnabled} />
            </div>
          </div>
        )}
      </div>

      <QRPaymentModal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        creatorName={displayName || "Creator"}
        creatorSlug={cleanSlug}
        amount={amountToPay}
        donorName={donorName}
        isAnonymous={isAnonymous}
        message={message}
        upiUri={transactionData?.upiUri}
        creatorUpiId={transactionData?.creatorUpiId || upiVpa}
        transactionId={transactionData?.transactionId}
        onPaymentConfirmed={handlePaymentConfirmed}
      />
    </div>
  );
}

export default TippingPreviewSection;
