"use client";

import { useState } from "react";
import {
  X,
  Share2,
  Check,
  Copy,
  ExternalLink,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { SocialPlatform } from "@/lib/socialPublisher";

interface SocialPublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  clip: {
    id: string;
    title: string;
    duration?: number;
    videoUrl?: string;
    videoSrc?: string;
    hypeScore?: number;
    timestampRange?: string;
    autoHookText?: string;
  };
}

type PublishStage = "IDLE" | "PUBLISHING" | "SUCCESS" | "ERROR";

export function SocialPublishModal({
  isOpen,
  onClose,
  clip,
}: SocialPublishModalProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<SocialPlatform>("instagram");
  const [caption, setCaption] = useState<string>(
    clip.autoHookText
      ? `${clip.autoHookText} - Insane clutch clip! #gaming #streamly`
      : `${clip.title} - Clip highlight from stream! #gaming #streamly`
  );
  const [stage, setStage] = useState<PublishStage>("IDLE");
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleStartPublish = async () => {
    setStage("PUBLISHING");
    setStatusMessage(`Publishing clip to ${selectedPlatform.toUpperCase()}...`);

    try {
      const res = await fetch("/api/social/publish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer streamly_creator_session_token",
        },
        body: JSON.stringify({
          clipId: clip.id,
          videoUrl: clip.videoSrc || clip.videoUrl || `/clips/${clip.id}.mp4`,
          title: clip.title,
          caption,
          platforms: [selectedPlatform],
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStage("ERROR");
        setStatusMessage(data.error || `Publishing failed with status ${res.status}`);
        return;
      }

      const platformResult = data.results?.find((r: any) => r.platform === selectedPlatform);

      if (platformResult && platformResult.status === "SUCCESS") {
        setPublishedUrl(platformResult.postUrl);
        setStage("SUCCESS");
        setStatusMessage(`Successfully published to ${selectedPlatform.toUpperCase()}!`);
      } else if (platformResult && platformResult.status === "QUOTA_EXCEEDED") {
        setStage("ERROR");
        setStatusMessage(platformResult.error || "Platform daily quota limit reached.");
      } else {
        setStage("ERROR");
        setStatusMessage(platformResult?.error || data.error || "Publishing encountered an error.");
      }
    } catch (err: any) {
      setStage("ERROR");
      setStatusMessage(err?.message || "Network error while connecting to publishing API.");
    }
  };

  const handleCopyLink = () => {
    if (!publishedUrl) return;
    navigator.clipboard.writeText(publishedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setStage("IDLE");
    setStatusMessage("");
    setPublishedUrl(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="w-[calc(100vw-24px)] sm:w-[460px] max-w-[480px] rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 space-y-5 shadow-lg relative text-zinc-900 dark:text-zinc-100">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-zinc-900 dark:text-zinc-100" />
            <h3 className="text-sm font-semibold tracking-tight">
              Publish Clip to Social
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clip Summary Pill */}
        <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 flex items-center justify-between text-xs">
          <div className="space-y-0.5 truncate max-w-[280px]">
            <div className="font-semibold truncate">{clip.title}</div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
              {clip.timestampRange || "00:00 - 00:30"} • {clip.duration ? `${clip.duration}s` : "30s"}
            </div>
          </div>
          <span className="px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-zinc-200 dark:bg-zinc-700 text-zinc-800 dark:text-zinc-200 shrink-0">
            Hype: {clip.hypeScore ?? 92}
          </span>
        </div>

        {/* Content Body: Idle / Config vs Publishing / Success / Error */}
        {stage === "IDLE" ? (
          <div className="space-y-4 text-xs">
            {/* Destination Selector */}
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Destination Platform
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "instagram", label: "Instagram Reels" },
                  { id: "youtube", label: "YouTube Shorts" },
                  { id: "tiktok", label: "TikTok Video" },
                  { id: "bluesky", label: "Bluesky Video" },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPlatform(p.id as any)}
                    className={`h-9 px-3 rounded-lg border text-center font-medium transition-colors cursor-pointer ${
                      selectedPlatform === p.id
                        ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 border-transparent shadow-xs"
                        : "bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700/50"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Post Caption */}
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Post Caption
              </label>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={3}
                className="w-full p-2.5 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-zinc-500 shadow-xs resize-none"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <button
                type="button"
                onClick={onClose}
                className="h-8 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleStartPublish}
                className="h-8 px-4 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Publish</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-xs py-2">
            {stage === "PUBLISHING" && (
              <div className="flex flex-col items-center justify-center py-6 space-y-3">
                <Loader2 className="w-6 h-6 animate-spin text-zinc-900 dark:text-zinc-100" />
                <p className="text-zinc-600 dark:text-zinc-400 font-medium">{statusMessage}</p>
              </div>
            )}

            {stage === "ERROR" && (
              <div className="space-y-4">
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">Publishing Failed</div>
                    <div className="text-[11px] mt-0.5">{statusMessage}</div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="h-8 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 font-medium"
                  >
                    Try Again
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-8 px-3 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-medium"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}

            {stage === "SUCCESS" && publishedUrl && (
              <div className="space-y-4 pt-1">
                <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    Published Link
                  </div>
                  <div className="flex items-center justify-between gap-2 bg-white dark:bg-zinc-900 p-2 rounded-md border border-zinc-200 dark:border-zinc-700">
                    <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300 truncate">
                      {publishedUrl}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="px-2.5 py-1 rounded bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1 shrink-0"
                    >
                      {copied ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3 text-zinc-500" />
                      )}
                      <span>{copied ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="h-8 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 font-medium"
                  >
                    Publish Another
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-8 px-4 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-semibold shadow-xs"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
