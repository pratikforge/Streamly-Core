"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import QRCode from "qrcode";
import {
  XIcon,
  CopyIcon,
  CheckIcon,
  ShieldCheckIcon,
  ExternalLinkIcon,
  FlameIcon,
  SparklesIcon,
} from "@/components/ui/icons";
import { formatINR } from "@/lib/utils";

export interface QRPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  creatorName?: string;
  creatorSlug?: string;
  amount: number;
  donorName: string;
  isAnonymous: boolean;
  message: string;
  upiUri?: string;
  creatorUpiId?: string;
  transactionId?: string;
  onPaymentConfirmed: () => void;
}

export function QRPaymentModal({
  isOpen,
  onClose,
  creatorName = "Creator",
  creatorSlug = "casetoo",
  amount,
  donorName,
  isAnonymous,
  message,
  upiUri,
  creatorUpiId = "casetoo@okhdfcbank",
  transactionId,
  onPaymentConfirmed,
}: QRPaymentModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;

    const uri =
      upiUri ||
      `upi://pay?pa=${creatorUpiId}&pn=${encodeURIComponent(
        creatorName
      )}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(
        `Streamly Tip from ${isAnonymous ? "Anonymous Supporter" : donorName || "Fan"}`
      )}&tr=${transactionId || `txn_${Date.now()}`}`;

    QRCode.toDataURL(uri, {
      width: 280,
      margin: 1.5,
      color: {
        dark: "#09090b",
        light: "#FFFFFF",
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => {
        console.error("Failed to generate QR code:", err);
      });
  }, [isOpen, upiUri, creatorUpiId, creatorName, amount, isAnonymous, donorName, transactionId]);

  if (!isOpen) return null;

  const handleCopyUpi = () => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(creatorUpiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleVerify = async () => {
    setIsVerifying(true);
    try {
      await fetch("/api/alerts/trigger-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorId: creatorSlug,
          tipperName: isAnonymous ? "Anonymous Fan" : donorName || "Supporter",
          amount,
          message: message || "Direct UPI tip received!",
        }),
      });

      setTimeout(() => {
        setIsVerifying(false);
        onPaymentConfirmed();
      }, 500);
    } catch {
      setIsVerifying(false);
      onPaymentConfirmed();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-sm rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6 shadow-2xl space-y-4">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
        >
          <XIcon className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-1 pt-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-bold text-zinc-700 dark:text-zinc-300">
            <FlameIcon className="w-3.5 h-3.5 text-indigo-600 dark:text-zinc-300" />
            <span>Support {creatorName}</span>
          </div>
          <div className="font-display font-black text-2xl text-zinc-900 dark:text-zinc-100">
            {formatINR(amount)}
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Scan using any UPI app to transfer directly
          </p>
        </div>

        {/* Scannable QR Code Box */}
        <div className="relative p-3.5 rounded-2xl bg-white flex flex-col items-center justify-center shadow-inner mx-auto w-fit border border-zinc-200">
          {qrDataUrl ? (
            <div className="relative w-52 h-52 sm:w-56 sm:h-56">
              <Image
                src={qrDataUrl}
                alt={`UPI QR Code to pay ${formatINR(amount)} to ${creatorName}`}
                fill
                className="object-contain rounded-lg"
              />
            </div>
          ) : (
            <div className="w-52 h-52 sm:w-56 sm:h-56 flex flex-col items-center justify-center gap-2">
              <span className="w-6 h-6 border-2 border-zinc-300 border-t-zinc-900 rounded-full animate-spin" />
              <span className="text-xs text-zinc-600 font-semibold">
                Rendering QR Code...
              </span>
            </div>
          )}

          <div className="mt-2 text-[11px] font-bold text-zinc-800 flex items-center gap-1.5">
            <span>Scan with GPay, PhonePe, Paytm, or BHIM</span>
          </div>
        </div>

        {/* UPI Details & Copy */}
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs">
            <div className="truncate pr-2">
              <span className="text-zinc-400 block text-[10px]">UPI ID</span>
              <span className="font-mono text-zinc-900 dark:text-zinc-100 font-semibold truncate">
                {creatorUpiId}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyUpi}
              className="px-2.5 py-1 rounded-lg bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 text-zinc-900 dark:text-zinc-100 text-[11px] font-bold transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <CheckIcon className="w-3 h-3 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <CopyIcon className="w-3 h-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          {/* Deep link for mobile users */}
          {upiUri && (
            <a
              href={upiUri}
              className="w-full py-2 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-indigo-600 dark:text-zinc-300 flex items-center justify-center gap-1.5 transition-colors sm:hidden"
            >
              <span>Pay directly via UPI App</span>
              <ExternalLinkIcon className="w-3 h-3" />
            </a>
          )}
        </div>

        {/* Action button */}
        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={handleVerify}
            disabled={isVerifying}
            className="w-full py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 font-display font-extrabold text-xs sm:text-sm tracking-wide shadow-xs transition-all flex items-center justify-center gap-1.5 active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {isVerifying ? (
              <span>Confirming Direct Transfer...</span>
            ) : (
              <>
                <SparklesIcon className="w-4 h-4" />
                <span>I&apos;ve Completed Payment</span>
              </>
            )}
          </button>
        </div>

        {/* Security badge */}
        <p className="text-[10px] text-center text-zinc-500 dark:text-zinc-400 flex items-center justify-center gap-1 pt-1">
          <ShieldCheckIcon className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
          <span>Instant Settlement directly to creator&apos;s bank account</span>
        </p>
      </div>
    </div>
  );
}

export default QRPaymentModal;
