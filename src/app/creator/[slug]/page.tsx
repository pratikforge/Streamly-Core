"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useParams } from "next/navigation";
import dynamic from "next/dynamic";
import { CheckIcon } from "@/components/ui/icons";
import { formatINR } from "@/lib/utils";

import { CreatorHero } from "@/components/creator/CreatorHero";
import { CreatorStats } from "@/components/creator/CreatorStats";
import { FundingGoal } from "@/components/creator/FundingGoal";
import { TrustIndicators } from "@/components/creator/TrustIndicators";
import { SupportersList, type SupporterItem } from "@/components/creator/SupportersList";
import { TipCard } from "@/components/creator/TipCard";
import { LiveChat } from "@/components/creator/LiveChat";
import { getStudioProfileBySlug } from "@/lib/creatorProfiles";

const QRPaymentModal = dynamic(
  () => import("@/components/creator/QRPaymentModal").then((m) => m.QRPaymentModal),
  { ssr: false }
);

interface TransactionPreviewData {
  transactionId: string;
  amount: number;
  creatorSlug: string;
  creatorUpiId: string;
  upiUri?: string;
}

export default function CreatorPage() {
  const params = useParams();
  const slugParam = (params?.slug as string) || "aarav";
  const slug = slugParam.toLowerCase();
  const studioProfile = getStudioProfileBySlug(slug);
  const creatorDisplayName =
    studioProfile?.displayName ||
    slug.charAt(0).toUpperCase() + slug.slice(1);
  const creatorUpiVpa = studioProfile?.upiId || `${slug}@okhdfcbank`;

  const [selectedAmount, setSelectedAmount] = useState<number>(199);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [donorName, setDonorName] = useState<string>("");
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");

  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [showQrModal, setShowQrModal] = useState<boolean>(false);
  const [paymentSuccess, setPaymentSuccess] = useState<boolean>(false);
  const [transactionData, setTransactionData] = useState<TransactionPreviewData | null>(null);

  // Zero-Fake Invariant: Starts at 0
  const [goal, setGoal] = useState({
    title: "Stream Goal",
    targetAmount: 150000,
    currentAmount: 0,
  });

  // Zero-Fake Invariant: Empty until genuine tips received
  const [recentSupporters, setRecentSupporters] = useState<SupporterItem[]>([]);
  const [topSupporters, setTopSupporters] = useState<SupporterItem[]>([]);

  useEffect(() => {
    if (typeof performance !== "undefined") {
      performance.mark("support-mounted");
      try {
        performance.measure("nav-about-to-support", "nav-click-support", "support-mounted");
      } catch {}
    }
  }, []);

  useEffect(() => {
    Promise.allSettled([
      fetch(`/api/goals?creatorId=${slug}`).then((res) => res.json()),
      fetch(`/api/leaderboard?creatorId=${slug}`).then((res) => res.json()),
    ]).then(([goalsResult, leaderboardResult]) => {
      if (
        goalsResult.status === "fulfilled" &&
        goalsResult.value?.success &&
        goalsResult.value.data
      ) {
        setGoal({
          title: goalsResult.value.data.title || "Stream Goal",
          targetAmount: goalsResult.value.data.targetAmount || 150000,
          currentAmount: goalsResult.value.data.currentAmount || 0,
        });
      }

      if (
        leaderboardResult.status === "fulfilled" &&
        leaderboardResult.value?.success &&
        leaderboardResult.value.data?.topSupporters?.length > 0
      ) {
        const formatted = leaderboardResult.value.data.topSupporters.map(
          (s: { rank?: number; name: string; badge?: string; totalAmount: number }, idx: number) => ({
            id: `top-${idx}`,
            rank: s.rank || idx + 1,
            name: s.name,
            message: s.badge || "VIP Supporter",
            amount: s.totalAmount,
            timeAgo: "Top Donor",
            avatar: idx % 2 === 0 ? "/images/avatars/rohan.jpg" : "/images/avatars/sneha.jpg",
          })
        );
        setTopSupporters(formatted);
      }
    });
  }, [slug]);

  const amountToPay = customAmount ? Number(customAmount) : selectedAmount;

  const handleSelectPreset = (amt: number) => {
    setSelectedAmount(amt);
    setCustomAmount("");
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
          creatorSlug: slug,
          amount: amountToPay,
          donorName: isAnonymous ? "Anonymous Fan" : donorName || "Fan",
          isAnonymous,
          message: finalMessage || "",
          paymentRoute: "UPI_INTENT",
        }),
      });

      const data = await res.json();

      if (data.success) {
        setTransactionData(data.data);
      } else {
        setTransactionData({
          transactionId: `txn_${Date.now()}_local`,
          amount: amountToPay,
          creatorSlug: slug,
          creatorUpiId: creatorUpiVpa,
        });
      }
    } catch {
      setTransactionData({
        transactionId: `txn_${Date.now()}_local`,
        amount: amountToPay,
        creatorSlug: slug,
        creatorUpiId: creatorUpiVpa,
      });
    } finally {
      setIsProcessing(false);
      setShowQrModal(true);
    }
  };

  const handlePaymentConfirmed = () => {
    setShowQrModal(false);
    setPaymentSuccess(true);

    setGoal((prev) => ({
      ...prev,
      currentAmount: prev.currentAmount + amountToPay,
    }));

    const newSupporter: SupporterItem = {
      id: `new_${Date.now()}`,
      rank: 1,
      name: isAnonymous ? "Anonymous Fan" : donorName || "Awesome Fan",
      message: message || "Stream support tip",
      amount: amountToPay,
      timeAgo: "Just now",
      avatar: "/brand/streamly-icon.png",
    };
    setRecentSupporters((prev) => [newSupporter, ...prev.slice(0, 4)]);

    try {
      import("canvas-confetti").then((mod) => {
        const confettiFn = mod.default;
        confettiFn({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#FFFFFF", "#D4D4D8", "#71717A", "#09090B"],
        });
      });
    } catch {}
  };

  const renderSuccessCard = () => (
    <div className="w-full rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-6 text-center space-y-4">
      <div className="w-12 h-12 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#09090B] dark:border-white text-[#09090B] dark:text-white flex items-center justify-center mx-auto">
        <CheckIcon className="w-6 h-6" />
      </div>
      <h3 className="font-display text-lg uppercase tracking-[0.06em] text-[#09090B] dark:text-white">
        Tip Transferred Directly
      </h3>
      <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] max-w-xs mx-auto leading-relaxed">
        <span className="font-mono tabular-nums font-semibold text-[#09090B] dark:text-white">
          {formatINR(amountToPay)}
        </span>{" "}
        transferred instantly to {creatorDisplayName}&apos;s bank account. Alert triggered live on stream.
      </p>
      {transactionData?.transactionId && (
        <div className="p-2.5 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A] text-[11px] font-mono tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
          Ref ID: {transactionData.transactionId}
        </div>
      )}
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
  );

  const renderTipCard = () => (
    <TipCard
      creatorName={creatorDisplayName}
      creatorSlug={slug}
      selectedAmount={selectedAmount}
      customAmount={customAmount}
      donorName={donorName}
      isAnonymous={isAnonymous}
      message={message}
      isProcessing={isProcessing}
      onSelectPreset={handleSelectPreset}
      onCustomAmountChange={setCustomAmount}
      onDonorNameChange={setDonorName}
      onAnonymousChange={setIsAnonymous}
      onMessageChange={setMessage}
      onSubmit={handleGenerateQR}
    />
  );

  return (
    <>
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Desktop Layout */}
        <div className="hidden lg:grid lg:grid-cols-12 lg:gap-6 items-start">
          <div className="lg:col-span-7 space-y-5">
            <CreatorHero creatorName={creatorDisplayName} />
            <CreatorStats />
            <FundingGoal
              title={goal.title}
              currentAmount={goal.currentAmount}
              targetAmount={goal.targetAmount}
            />
            <TrustIndicators />
            <SupportersList
              recentSupporters={recentSupporters}
              topSupporters={topSupporters}
            />
          </div>

          <div className="lg:col-span-5 space-y-5 sticky top-20">
            {paymentSuccess ? renderSuccessCard() : renderTipCard()}
            <LiveChat creatorSlug={slug} />
          </div>
        </div>

        {/* Mobile Layout */}
        <div className="flex flex-col space-y-5 lg:hidden">
          <CreatorHero creatorName={creatorDisplayName} />
          <CreatorStats />
          <FundingGoal
            title={goal.title}
            currentAmount={goal.currentAmount}
            targetAmount={goal.targetAmount}
          />
          {paymentSuccess ? renderSuccessCard() : renderTipCard()}
          <TrustIndicators />
          <SupportersList
            recentSupporters={recentSupporters}
            topSupporters={topSupporters}
          />
          <LiveChat creatorSlug={slug} />
        </div>
      </main>

      <QRPaymentModal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        creatorName={creatorDisplayName}
        creatorSlug={slug}
        amount={amountToPay}
        donorName={donorName}
        isAnonymous={isAnonymous}
        message={message}
        upiUri={transactionData?.upiUri}
        creatorUpiId={transactionData?.creatorUpiId || `${slug}@okhdfcbank`}
        transactionId={transactionData?.transactionId}
        onPaymentConfirmed={handlePaymentConfirmed}
      />
    </>
  );
}
