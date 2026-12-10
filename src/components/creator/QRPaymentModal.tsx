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
      }, 400);
    } catch {
      setIsVerifying(false);
      onPaymentConfirmed();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
      <div className="relative w-full max-w-sm rounded-xl bg-white dark:bg-[#18181B] border border-[#D4D4D8] dark:border-[#3F3F46] p-5 sm:p-6 space-y-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] flex items-center justify-center text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white transition-colors cursor-pointer"
        >
          <XIcon className="w-4 h-4" />
        </button>

        <div className="text-center space-y-1.5 pt-1">
          <div className="text-[11px] font-medium text-[#71717A] uppercase tracking-wider">
            Support {creatorName}
          </div>
          <div className="font-mono tabular-nums font-bold text-2xl text-[#09090B] dark:text-white">
            {formatINR(amount)}
          </div>
          <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
            Scan using any UPI app to transfer directly
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-white flex flex-col items-center justify-center mx-auto w-fit border border-[#E4E4E7]">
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
              <span className="w-6 h-6 border-2 border-[#E4E4E7] border-t-[#09090B] rounded-full animate-spin" />
              <span className="text-xs text-[#52525B] font-medium">
                Rendering QR Code...
              </span>
            </div>
          )}

          <div className="mt-2 text-[11px] font-medium text-[#52525B]">
            Scan with GPay, PhonePe, Paytm, or BHIM
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A] text-xs">
            <div className="truncate pr-2">
              <span className="text-[#71717A] block text-[10px] uppercase tracking-wider">
                UPI ID
              </span>
              <span className="font-mono text-[#09090B] dark:text-white font-semibold truncate">
                {creatorUpiId}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyUpi}
              className="h-7 px-2.5 rounded-md bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] text-[#09090B] dark:text-white text-[11px] font-semibold transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <CheckIcon className="w-3 h-3" />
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

          {upiUri && (
            <a
              href={upiUri}
              className="w-full h-9 px-3 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A] text-xs font-semibold text-[#09090B] dark:text-white flex items-center justify-center gap-1.5 transition-colors sm:hidden"
            >
              <span>Pay directly via UPI App</span>
              <ExternalLinkIcon className="w-3 h-3" />
            </a>
          )}
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={handleVerify}
            disabled={isVerifying}
            className="w-full h-10 px-4 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            {isVerifying ? (
              <span>Confirming Direct Transfer...</span>
            ) : (
              <>
                <CheckIcon className="w-4 h-4" />
                <span>I&apos;ve Completed Payment</span>
              </>
            )}
          </button>
        </div>

        <p className="text-[11px] text-center text-[#71717A] flex items-center justify-center gap-1.5 pt-1">
          <ShieldCheckIcon className="w-3.5 h-3.5 text-[#09090B] dark:text-white shrink-0" />
          <span>Instant Settlement directly to creator&apos;s bank account</span>
        </p>
      </div>
    </div>
  );
}

export default QRPaymentModal;
