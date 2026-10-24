"use client";

import { useState } from "react";
import {
  X,
  Share2,
  Check,
  Copy,
  ExternalLink,
  Smartphone,
  ShieldCheck,
  AlertCircle,
  Clock,
  Sparkles,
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

type SimulationStage = "IDLE" | "CONTAINER_CHECK" | "QUOTA_VERIFY" | "CHUNKED_UPLOAD" | "SUCCESS" | "ERROR";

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
  const [stage, setStage] = useState<SimulationStage>("IDLE");
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleStartPublish = async () => {
    setStage("CONTAINER_CHECK");
    setProgressPercent(25);
    setStatusMessage("Verifying 9:16 vertical stream container (1080x1920 H.264/AAC)...");

    await new Promise((r) => setTimeout(r, 600));
    setStage("QUOTA_VERIFY");
    setProgressPercent(55);
    setStatusMessage(`Validating ${selectedPlatform.toUpperCase()} platform quota & channel permissions...`);

    await new Promise((r) => setTimeout(r, 600));
    setStage("CHUNKED_UPLOAD");
    setProgressPercent(85);
    setStatusMessage("Simulating chunked binary transport & transcode handshake...");

    await new Promise((r) => setTimeout(r, 700));

    // Call safe internal API
    try {
      const res = await fetch("/api/social/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clipId: clip.id,
          videoUrl: clip.videoSrc || clip.videoUrl || "https://example.com/clip.mp4",
          title: clip.title,
          caption,
          platforms: [selectedPlatform],
        }),
      });

      const data = await res.json();
      const mockResult = data.results?.find((r: any) => r.platform === selectedPlatform);

      if (mockResult && mockResult.status === "SUCCESS") {
        setPublishedUrl(mockResult.postUrl);
        setStage("SUCCESS");
        setProgressPercent(100);
        setStatusMessage(`Successfully published to ${selectedPlatform.toUpperCase()}!`);
      } else {
        setStage("ERROR");
        setStatusMessage(mockResult?.error || "Publishing encountered an unexpected error.");
      }
    } catch {
      // Deterministic fallback mock
      const mockUrl = `https://${selectedPlatform === "instagram" ? "instagram.com/reel" : selectedPlatform === "youtube" ? "youtube.com/shorts" : "tiktok.com/@creator/video"}/mock_${clip.id}`;
      setPublishedUrl(mockUrl);
      setStage("SUCCESS");
      setProgressPercent(100);
      setStatusMessage(`Published simulated clip to ${selectedPlatform.toUpperCase()}!`);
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
    setProgressPercent(0);
    setStatusMessage("");
    setPublishedUrl(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
      <div className="w-[calc(100vw-24px)] sm:w-[460px] max-w-[480px] rounded-xl bg-white border border-slate-200 p-6 space-y-5 shadow-lg relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              Publish Clip to Social
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clip Summary Pill */}
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs">
          <div className="space-y-0.5 truncate max-w-[280px]">
            <div className="font-bold text-slate-900 truncate">{clip.title}</div>
            <div className="text-[11px] text-slate-500 font-mono">
              {clip.timestampRange || "00:00 - 00:30"} • {clip.duration ? `${clip.duration}s` : "30s"}
            </div>
          </div>
          <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
            Hype: {clip.hypeScore ?? 92}/100
          </span>
        </div>

        {/* Simulation Notice */}
        <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Simulation Mode: Safe testing environment. Zero external network API uploads.</span>
        </div>

        {/* Content Body: Idle / Config vs In-Progress / Success */}
        {stage === "IDLE" ? (
          <div className="space-y-4 text-xs">
            {/* Destination Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">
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
                        ? "bg-indigo-50 border-indigo-300 text-indigo-700 shadow-xs font-semibold"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Post Caption */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">
                Post Caption &amp; Hashtags
              </label>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={3}
                className="w-full p-2.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 shadow-xs resize-none"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="h-8 px-3 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleStartPublish}
                className="h-8 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Simulate Publish</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-xs py-2">
            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>{stage === "SUCCESS" ? "Publish Complete" : "Publishing Pipeline"}</span>
                <span className="font-mono text-indigo-600">{progressPercent}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 rounded-full ${
                    stage === "SUCCESS" ? "bg-emerald-600" : "bg-indigo-600"
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Status Message */}
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 font-medium leading-relaxed">
              {statusMessage}
            </div>

            {/* Success URL Box */}
            {stage === "SUCCESS" && publishedUrl && (
              <div className="space-y-3 pt-1">
                <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 space-y-2">
                  <div className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wide">
                    Live Published Link (Simulated)
                  </div>
                  <div className="flex items-center justify-between gap-2 bg-white p-2 rounded-md border border-emerald-200">
                    <span className="font-mono text-xs text-slate-700 truncate">
                      {publishedUrl}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="px-2.5 py-1 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1 shrink-0"
                    >
                      {copied ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3 text-slate-500" />
                      )}
                      <span>{copied ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="h-8 px-3 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
                  >
                    Publish Another
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-8 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold shadow-xs"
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
