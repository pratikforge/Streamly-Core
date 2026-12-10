"use client";

import { Suspense, useState, useMemo, useRef, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { LayoutMode } from "@/lib/videoLayoutEngine";
import {
  SubtitlePresetId,
  SubtitleToken,
} from "@/lib/subtitleEngine";
import { KineticSubtitlePreview } from "@/components/clip/KineticSubtitlePreview";
import { ViralityScorecard, score3ActVirality } from "@/lib/viralityJudge";
import { SocialPublishModal } from "@/components/dashboard/SocialPublishModal";
import { StreamlyBrandLogo } from "@/components/brand/StreamlyBrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

interface ClipData {
  id: string;
  title: string;
  videoId?: string;
  videoSrc?: string;
  startTime: number;
  endTime: number;
  duration: number;
  timestampRange: string;
  hypeReason: string;
  hypeScore: number;
  triggerSignals: string[];
}

function formatSeconds(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
}

const SAMPLE_SUBTITLE_TOKENS: SubtitleToken[] = [
  { text: "Streamly", startMs: 500, endMs: 1200, confidence: 0.98 },
  { text: "delivers", startMs: 1200, endMs: 1600, confidence: 0.95 },
  { text: "instant", startMs: 1600, endMs: 2100, confidence: 0.99 },
  { text: "UPI", startMs: 2100, endMs: 2500, confidence: 0.97 },
  { text: "tipping", startMs: 2500, endMs: 3100, confidence: 0.96 },
  { text: "and", startMs: 3200, endMs: 3400, confidence: 0.94 },
  { text: "smart", startMs: 3400, endMs: 3900, confidence: 0.95 },
  { text: "AI", startMs: 3900, endMs: 4300, confidence: 0.98 },
  { text: "highlight", startMs: 4300, endMs: 4900, confidence: 0.96 },
  { text: "clipping", startMs: 4900, endMs: 5600, confidence: 0.97 },
  { text: "for", startMs: 5700, endMs: 6000, confidence: 0.95 },
  { text: "modern", startMs: 6000, endMs: 6600, confidence: 0.96 },
  { text: "creators!", startMs: 6600, endMs: 7400, confidence: 0.99 },
];

function ClipStudioContent() {
  const searchParams = useSearchParams();

  const initialClip = useMemo<ClipData>(() => {
    const id = searchParams.get("id") || "clip-1";
    const title = searchParams.get("title") || "Highlight Moment";
    const videoId = searchParams.get("videoId") || undefined;
    const videoSrc = searchParams.get("videoSrc") || "";
    const startTime = parseFloat(searchParams.get("start") || "0");
    const endTime = parseFloat(searchParams.get("end") || "30");
    const duration = parseFloat(searchParams.get("duration") || "30");
    const timestampRange =
      searchParams.get("range") ||
      `${formatSeconds(startTime)} - ${formatSeconds(endTime)}`;
    const hypeReason =
      searchParams.get("reason") ||
      "Engagement peak identified during stream window.";
    const hypeScore = parseInt(searchParams.get("score") || "80", 10);
    const rawSignals = searchParams.get("signals") || "CHAT_SPIKE";
    const triggerSignals = rawSignals.split(",").filter(Boolean);

    return {
      id,
      title,
      videoId,
      videoSrc,
      startTime,
      endTime,
      duration: duration || Math.max(1, endTime - startTime),
      timestampRange,
      hypeReason,
      hypeScore,
      triggerSignals,
    };
  }, [searchParams]);

  const [clip] = useState<ClipData>(initialClip);
  const [aspectRatio, setAspectRatio] = useState<"9:16" | "16:9">("9:16");
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("fill");
  const [captionsEnabled, setCaptionsEnabled] = useState<boolean>(true);
  const [subtitlePreset, setSubtitlePreset] =
    useState<SubtitlePresetId>("kinetic-bold-punch");

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState<boolean>(false);

  const viralityScorecard = useMemo<ViralityScorecard>(() => {
    return score3ActVirality(
      {
        startTime: clip.startTime,
        endTime: clip.endTime,
        duration: clip.duration,
        text: `${clip.title}. ${clip.hypeReason}`,
        rawScore: clip.hypeScore,
      },
      [
        { timestamp: clip.startTime + 2, volumeDb: -10 },
        { timestamp: clip.endTime - 3, volumeDb: -6 },
      ]
    );
  }, [clip]);

  // Initial seek on mount to clip start time
  useEffect(() => {
    if (videoRef.current && clip.videoSrc) {
      videoRef.current.currentTime = clip.startTime || 0;
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  }, [clip.startTime, clip.videoSrc]);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      // Loop within clip boundary
      if (clip.endTime && videoRef.current.currentTime >= clip.endTime) {
        videoRef.current.currentTime = clip.startTime;
      }
    }
  };

  const togglePlay = () => {
    if (!videoRef.current || !clip.videoSrc) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#09090B] dark:text-white flex flex-col">
      {/* Top Studio Bar */}
      <header className="sticky top-0 z-30 bg-[#FAFAFA] dark:bg-[#111113] border-b border-[#E4E4E7] dark:border-[#27272A] px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white transition-colors"
          >
            <StreamlyBrandLogo size={22} />
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m12 19-7-7 7-7" />
              <path d="M19 12H5" />
            </svg>
            <span>Dashboard</span>
          </Link>
          <div className="h-4 w-px bg-[#E4E4E7] dark:bg-[#27272A]" />
          <h1 className="font-display text-xs uppercase tracking-[0.08em] text-[#09090B] dark:text-white truncate max-w-xs md:max-w-md">
            {clip.title}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(
                `${clip.title}\n${viralityScorecard.autoHookText}\n#streamly`
              );
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="h-9 px-3 rounded-lg border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B] text-xs font-semibold text-[#09090B] dark:text-white hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copied ? (
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#09090B] dark:text-white" aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
              </svg>
            )}
            <span>{copied ? "Copied" : "Copy Metadata"}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPublishModalOpen(true)}
            className="h-9 px-4 rounded-lg bg-[#09090B] hover:bg-[#27272A] dark:bg-white dark:hover:bg-[#E4E4E7] text-white dark:text-[#09090B] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            <span>Direct Publish</span>
          </button>
        </div>
      </header>

      {/* Main Studio Split Layout */}
      <div className="flex-1 max-w-7xl mx-auto w-full p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Interactive Video Preview (Device View) */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center space-y-4">
          {/* Device Frame */}
          <div
            className={`relative rounded-2xl overflow-hidden bg-black shadow-xl border border-zinc-800 transition-all ${
              aspectRatio === "9:16"
                ? "w-[280px] sm:w-[320px] md:w-[340px] aspect-[9/16]"
                : "w-full max-w-[580px] aspect-video"
            }`}
          >
            {clip.videoSrc ? (
              <video
                ref={videoRef}
                src={clip.videoSrc}
                onTimeUpdate={handleTimeUpdate}
                playsInline
                loop
                autoPlay
                muted={isMuted}
                className={`w-full h-full ${
                  layoutMode === "fit" ? "object-contain bg-zinc-900" : "object-cover"
                }`}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-zinc-400 space-y-2">
                <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="18" height="18" x="3" y="3" rx="2" />
                  <path d="M7 3v18" />
                  <path d="M3 7.5h4" />
                  <path d="M3 12h18" />
                  <path d="M3 16.5h4" />
                  <path d="M17 3v18" />
                  <path d="M17 7.5h4" />
                  <path d="M17 16.5h4" />
                </svg>
                <div className="text-xs font-semibold text-white">No Video Source Attached</div>
                <div className="text-[11px] text-zinc-500">Provide a video URL or upload a clip in Clipper.</div>
              </div>
            )}

            {/* Kinetic Subtitles Overlay */}
            {captionsEnabled && clip.videoSrc && (
              <div className="absolute inset-x-0 bottom-16 z-10">
                <KineticSubtitlePreview
                  tokens={SAMPLE_SUBTITLE_TOKENS}
                  currentTimeMs={currentTime * 1000}
                  presetId={subtitlePreset}
                />
              </div>
            )}

            {/* In-Frame Play/Pause Overlay */}
            {clip.videoSrc && !isPlaying && (
              <button
                type="button"
                onClick={togglePlay}
                className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/40 transition-colors group cursor-pointer"
              >
                <div className="w-16 h-16 rounded-full bg-white/90 text-zinc-900 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                  <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" className="ml-1 text-zinc-900" aria-hidden="true">
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </svg>
                </div>
              </button>
            )}

            {/* Audio Mute Button */}
            {clip.videoSrc && (
              <button
                type="button"
                onClick={() => setIsMuted(!isMuted)}
                className="absolute bottom-4 right-4 p-2 rounded-lg bg-black/60 hover:bg-black/80 text-white text-xs flex items-center gap-1.5 backdrop-blur-xs transition-colors cursor-pointer"
              >
                {isMuted ? (
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <line x1="22" x2="16" y1="9" y2="15" />
                    <line x1="16" x2="22" y1="9" y2="15" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  </svg>
                )}
              </button>
            )}
          </div>

          {/* Quick Scrub Controls */}
          {clip.videoSrc && (
            <div className="flex items-center gap-3 w-full max-w-sm px-4 py-2 bg-[#FAFAFA] dark:bg-[#18181B] rounded-xl border border-[#E4E4E7] dark:border-[#27272A]">
              <button
                type="button"
                onClick={togglePlay}
                className="p-1 rounded-md text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white cursor-pointer"
              >
                {isPlaying ? (
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                    <rect x="6" y="4" width="4" height="16" />
                    <rect x="14" y="4" width="4" height="16" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </svg>
                )}
              </button>
              <div className="flex-1 font-mono tabular-nums text-xs text-[#52525B] dark:text-[#A1A1AA] text-center">
                {formatSeconds(currentTime)} / {formatSeconds(clip.duration)}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Customization Controls & Virality Insights */}
        <div className="lg:col-span-5 space-y-4">
          {/* Virality Scorecard */}
          <div className="p-5 rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[11px] uppercase tracking-[0.08em] text-[#52525B] dark:text-[#A1A1AA] flex items-center gap-1.5">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#09090B] dark:text-white" aria-hidden="true">
                  <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                  <polyline points="17 6 23 6 23 12" />
                </svg>
                <span>3-Act Virality Analysis</span>
              </h2>
              <span className="text-xs font-bold font-mono tabular-nums px-2 py-0.5 rounded bg-[#F4F4F5] dark:bg-[#27272A] text-[#09090B] dark:text-white border border-[#E4E4E7] dark:border-[#3F3F46]">
                {viralityScorecard.compositeScore}/100
              </span>
            </div>

            <div className="p-3 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A] text-xs space-y-1">
              <div className="font-semibold text-[#09090B] dark:text-white">
                Suggested Hook Headline:
              </div>
              <div className="text-[#52525B] dark:text-[#A1A1AA]">
                &ldquo;{viralityScorecard.autoHookText}&rdquo;
              </div>
            </div>
          </div>

          {/* Aspect & Re-framing Settings */}
          <div className="p-5 rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] space-y-4">
            <h2 className="font-display text-[11px] uppercase tracking-[0.08em] text-[#52525B] dark:text-[#A1A1AA] flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="12 2 2 7 12 12 22 7 12 2" />
                <polyline points="2 17 12 22 22 17" />
                <polyline points="2 12 12 17 22 12" />
              </svg>
              <span>Aspect Ratio &amp; Re-framing</span>
            </h2>

            {/* Aspect Selector */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setAspectRatio("9:16")}
                className={`p-2.5 rounded-lg border flex items-center justify-center gap-2 font-medium transition-colors cursor-pointer ${
                  aspectRatio === "9:16"
                    ? "bg-[#09090B] text-white dark:bg-white dark:text-[#09090B] border-transparent"
                    : "bg-white dark:bg-[#18181B] border-[#E4E4E7] dark:border-[#27272A] text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A]"
                }`}
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
                  <path d="M12 18h.01" />
                </svg>
                <span>9:16 Vertical</span>
              </button>
              <button
                type="button"
                onClick={() => setAspectRatio("16:9")}
                className={`p-2.5 rounded-lg border flex items-center justify-center gap-2 font-medium transition-colors cursor-pointer ${
                  aspectRatio === "16:9"
                    ? "bg-[#09090B] text-white dark:bg-white dark:text-[#09090B] border-transparent"
                    : "bg-white dark:bg-[#18181B] border-[#E4E4E7] dark:border-[#27272A] text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A]"
                }`}
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="14" x="2" y="5" rx="2" />
                  <line x1="2" x2="22" y1="10" y2="10" />
                </svg>
                <span>16:9 Landscape</span>
              </button>
            </div>

            {/* Layout Mode Selector (Only in 9:16) */}
            {aspectRatio === "9:16" && (
              <div className="space-y-1.5 pt-2 border-t border-[#E4E4E7] dark:border-[#27272A] text-xs">
                <label className="text-[#52525B] dark:text-[#A1A1AA] font-medium">Layout Reframing Mode</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "fill", label: "Center Crop (Fill)" },
                    { id: "fit", label: "Letterbox (Fit)" },
                    { id: "split", label: "Split Stack (Cam+Game)" },
                    { id: "blur-sides", label: "Blur Background" },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setLayoutMode(mode.id as LayoutMode)}
                      className={`p-2 rounded-lg border text-center transition-colors cursor-pointer ${
                        layoutMode === mode.id
                          ? "bg-[#09090B] text-white border-[#09090B] dark:bg-white dark:text-[#09090B] dark:border-white font-semibold"
                          : "bg-white dark:bg-[#18181B] border-[#E4E4E7] dark:border-[#27272A] text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A]"
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Subtitle Presets */}
          <div className="p-5 rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[11px] uppercase tracking-[0.08em] text-[#52525B] dark:text-[#A1A1AA] flex items-center gap-1.5">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="4 7 4 4 20 4 20 7" />
                  <line x1="9" x2="15" y1="20" y2="20" />
                  <line x1="12" x2="12" y1="4" y2="20" />
                </svg>
                <span>Kinetic Word-by-Word Subtitles</span>
              </h2>
              <button
                type="button"
                onClick={() => setCaptionsEnabled(!captionsEnabled)}
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-md border cursor-pointer transition-colors ${
                  captionsEnabled
                    ? "bg-[#09090B] text-white border-[#09090B] dark:bg-white dark:text-[#09090B] dark:border-white"
                    : "bg-[#F4F4F5] dark:bg-[#27272A] border-[#E4E4E7] dark:border-[#3F3F46] text-[#52525B] dark:text-[#A1A1AA]"
                }`}
              >
                {captionsEnabled ? "Captions ON" : "Captions OFF"}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { id: "kinetic-bold-punch", name: "Bold Punch" },
                { id: "streamly-clean-sub", name: "Clean Minimalist" },
                { id: "karaoke-bounce", name: "Karaoke Word Jump" },
                { id: "neon-cyan-surge", name: "High Contrast Surge" },
              ].map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setSubtitlePreset(preset.id as SubtitlePresetId)}
                  className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                    subtitlePreset === preset.id
                      ? "bg-[#09090B] text-white dark:bg-white dark:text-[#09090B] border-transparent font-semibold"
                      : "bg-white dark:bg-[#18181B] border-[#E4E4E7] dark:border-[#27272A] text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A]"
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Unified Interactive Social Publish Modal */}
      {isPublishModalOpen && (
        <SocialPublishModal
          isOpen={isPublishModalOpen}
          onClose={() => setIsPublishModalOpen(false)}
          clip={{
            id: clip.id,
            title: clip.title,
            duration: clip.duration,
            videoSrc: clip.videoSrc || "",
            hypeScore: clip.hypeScore,
            timestampRange: clip.timestampRange,
            autoHookText: viralityScorecard.autoHookText,
          }}
        />
      )}
    </div>
  );
}

export default function ClipStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white dark:bg-[#09090B] flex items-center justify-center font-mono text-xs text-[#71717A]">
          LOADING_CLIP_STUDIO...
        </div>
      }
    >
      <ClipStudioContent />
    </Suspense>
  );
}
