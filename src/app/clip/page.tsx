"use client";

import { Suspense, useState, useMemo, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Download,
  Share2,
  Check,
  Smartphone,
  Monitor,
  Youtube,
  Instagram,
  Scissors,
  Play,
  Pause,
  Volume2,
  Copy,
  Layers,
  Type,
  TrendingUp,
  X,
  ExternalLink,
} from "lucide-react";
import { LayoutMode } from "@/lib/videoLayoutEngine";
import {
  SubtitlePresetId,
  SubtitleToken,
} from "@/lib/subtitleEngine";
import { KineticSubtitlePreview } from "@/components/clip/KineticSubtitlePreview";
import { ViralityScorecard, score3ActVirality } from "@/lib/viralityJudge";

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

// Sample subtitle tokens for 60fps word-by-word kinetic animation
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
  { text: "Zero", startMs: 8000, endMs: 8500, confidence: 0.98 },
  { text: "commission,", startMs: 8500, endMs: 9300, confidence: 0.96 },
  { text: "pure", startMs: 9400, endMs: 9800, confidence: 0.97 },
  { text: "creator", startMs: 9800, endMs: 10400, confidence: 0.98 },
  { text: "freedom.", startMs: 10400, endMs: 11200, confidence: 0.99 },
];

function ClipStudioContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Initial clip data from URL or defaults
  const initialClip = useMemo<ClipData>(() => {
    const id = searchParams.get("id") || "clip-1";
    const title = searchParams.get("title") || "1v4 Ace Clutch Victory";
    const videoId = searchParams.get("videoId") || undefined;
    const videoSrc = searchParams.get("videoSrc") || "/video/bg.mp4";
    const startTime = parseFloat(searchParams.get("start") || "0");
    const endTime = parseFloat(searchParams.get("end") || "30");
    const duration = parseFloat(searchParams.get("duration") || "30");
    const timestampRange =
      searchParams.get("range") ||
      `${formatSeconds(startTime)} - ${formatSeconds(endTime)}`;
    const hypeReason =
      searchParams.get("reason") ||
      "Incredible 1v4 round turnaround with synchronized viewer chat explosion and audio spike.";
    const hypeScore = parseInt(searchParams.get("score") || "94", 10);
    const rawSignals = searchParams.get("signals") || "AUDIO_SPIKE,CLUTCH_MOMENT";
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

  // Video Player state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState<boolean>(false);
  const [publishPlatform, setPublishPlatform] = useState<
    "instagram" | "youtube" | "tiktok" | "bluesky"
  >("instagram");
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [publishResult, setPublishResult] = useState<string | null>(null);

  // 3-Act Virality Scorecard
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

  // Video scrub time update
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    setPublishResult(null);
    try {
      const res = await fetch("/api/social/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clipId: clip.id,
          videoUrl: clip.videoSrc || "https://example.com/clip.mp4",
          title: viralityScorecard.autoHookText || clip.title,
          caption: `${clip.title} #streamly #gaming #highlights`,
          platforms: [publishPlatform],
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setPublishResult(
          `Published successfully to ${publishPlatform.toUpperCase()}!`
        );
      } else {
        setPublishResult(data.error || "Publishing encountered an issue.");
      }
    } catch {
      setPublishResult("Network error while communicating with publisher.");
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Studio Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Dashboard</span>
          </Link>
          <div className="h-4 w-px bg-slate-200" />
          <h1 className="text-sm font-bold text-slate-900 tracking-tight truncate max-w-xs md:max-w-md">
            {clip.title}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(
                `${clip.title}\n${viralityScorecard.autoHookText}\n#streamly #gaming`
              );
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="h-8 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 transition-colors"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? "Copied" : "Copy Metadata"}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPublishModalOpen(true)}
            className="h-8 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Publish Clip</span>
          </button>
        </div>
      </header>

      {/* Main Studio Workstation Layout */}
      <div className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Video Preview (7 cols) */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center bg-white border border-slate-200 rounded-xl p-4 md:p-6 shadow-xs">
          {/* Aspect Ratio Switcher */}
          <div className="flex items-center gap-2 mb-4">
            <button
              type="button"
              onClick={() => setAspectRatio("9:16")}
              className={`h-7 px-3 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
                aspectRatio === "9:16"
                  ? "bg-indigo-50 border border-indigo-200 text-indigo-700"
                  : "bg-slate-100 text-slate-600 hover:text-slate-900"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>9:16 Vertical</span>
            </button>
            <button
              type="button"
              onClick={() => setAspectRatio("16:9")}
              className={`h-7 px-3 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
                aspectRatio === "16:9"
                  ? "bg-indigo-50 border border-indigo-200 text-indigo-700"
                  : "bg-slate-100 text-slate-600 hover:text-slate-900"
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>16:9 Horizontal</span>
            </button>
          </div>

          {/* Interactive Player Canvas */}
          <div
            className={`relative overflow-hidden bg-black rounded-xl border border-slate-200 shadow-md transition-all duration-200 ${
              aspectRatio === "9:16"
                ? "w-[280px] sm:w-[320px] md:w-[340px] aspect-[9/16]"
                : "w-full max-w-[580px] aspect-video"
            }`}
          >
            <video
              ref={videoRef}
              src={clip.videoSrc || "/video/bg.mp4"}
              onTimeUpdate={handleTimeUpdate}
              playsInline
              loop
              autoPlay
              muted
              className={`w-full h-full ${
                layoutMode === "fit" ? "object-contain bg-zinc-900" : "object-cover"
              }`}
            />

            {/* Kinetic Subtitles Overlay */}
            {captionsEnabled && (
              <div className="absolute inset-x-0 bottom-16 z-10">
                <KineticSubtitlePreview
                  tokens={SAMPLE_SUBTITLE_TOKENS}
                  currentTimeMs={currentTime * 1000}
                  presetId={subtitlePreset}
                />
              </div>
            )}

            {/* Player Controls Bar */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 flex items-center gap-3 text-white">
              <button
                type="button"
                onClick={togglePlay}
                className="hover:opacity-80 transition-opacity"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 fill-white" />
                ) : (
                  <Play className="w-4 h-4 fill-white" />
                )}
              </button>

              <input
                type="range"
                min="0"
                max={clip.duration || 30}
                step="0.1"
                value={currentTime}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setCurrentTime(val);
                  if (videoRef.current) {
                    videoRef.current.currentTime = val;
                  }
                }}
                className="flex-1 h-1.5 bg-white/30 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />

              <div className="text-[11px] font-mono text-zinc-300 tabular-nums">
                {formatSeconds(currentTime)} / {formatSeconds(clip.duration)}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Controls, Virality Scorecard & Presets (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Virality Scorecard */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-600" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Virality Scorecard
                </h2>
              </div>
              <div className="flex items-center gap-1 text-sm font-extrabold text-indigo-600">
                <span>{viralityScorecard.compositeScore}</span>
                <span className="text-xs text-slate-400 font-normal">/100</span>
              </div>
            </div>

            {/* Auto-Hook Header */}
            <div className="mt-3.5 bg-slate-50 border border-slate-200/80 rounded-lg p-3">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Detected Hook Line
              </div>
              <div className="text-sm font-semibold text-slate-900 leading-snug">
                &ldquo;{viralityScorecard.autoHookText}&rdquo;
              </div>
            </div>

            {/* 3-Act Breakdown Metrics */}
            <div className="mt-4 space-y-2.5 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-600 font-medium">
                    Act 1: Opening Hook (40%)
                  </span>
                  <span className="font-semibold text-slate-900">
                    {viralityScorecard.hookScore}%
                  </span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full"
                    style={{ width: `${viralityScorecard.hookScore}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-600 font-medium">
                    Act 2: Speech Pacing (30%)
                  </span>
                  <span className="font-semibold text-slate-900">
                    {viralityScorecard.pacingScore}%
                  </span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full"
                    style={{ width: `${viralityScorecard.pacingScore}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-600 font-medium">
                    Act 3: Climax Payoff (30%)
                  </span>
                  <span className="font-semibold text-slate-900">
                    {viralityScorecard.payoffScore}%
                  </span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full"
                    style={{ width: `${viralityScorecard.payoffScore}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Dynamic Layout Engine Mode Switcher */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <Layers className="w-4 h-4 text-indigo-600" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Reframing Layout
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { id: "fill", label: "Fill (Face Centroid)" },
                { id: "split", label: "Split (Host & Content)" },
                { id: "fit", label: "Fit (Blurred Backdrop)" },
                { id: "pip", label: "Picture in Picture" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLayoutMode(opt.id as LayoutMode)}
                  className={`h-9 px-3 rounded-lg border text-left font-medium transition-colors ${
                    layoutMode === opt.id
                      ? "bg-indigo-50 border-indigo-300 text-indigo-700"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Kinetic Subtitles Style Preset */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Type className="w-4 h-4 text-indigo-600" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Kinetic Subtitles
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCaptionsEnabled(!captionsEnabled)}
                className={`text-xs font-semibold px-2 py-0.5 rounded border ${
                  captionsEnabled
                    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                    : "bg-slate-100 border-slate-200 text-slate-500"
                }`}
              >
                {captionsEnabled ? "Active" : "Disabled"}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { id: "kinetic-bold-punch", label: "Bold Punch" },
                { id: "kinetic-word-glow", label: "Word Glow" },
                { id: "kinetic-box-highlight", label: "Box Highlight" },
                { id: "kinetic-editorial-clean", label: "Editorial Clean" },
              ].map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    setSubtitlePreset(preset.id as SubtitlePresetId)
                  }
                  className={`h-9 px-3 rounded-lg border text-left font-medium transition-colors ${
                    subtitlePreset === preset.id
                      ? "bg-indigo-50 border-indigo-300 text-indigo-700"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Direct Social Publish Modal */}
      {isPublishModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-md">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                Direct Social Publish
              </h2>
              <button
                type="button"
                onClick={() => setIsPublishModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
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
                      onClick={() => setPublishPlatform(p.id as any)}
                      className={`h-9 px-3 rounded-lg border text-center font-medium transition-colors ${
                        publishPlatform === p.id
                          ? "bg-indigo-50 border-indigo-300 text-indigo-700"
                          : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  Post Caption
                </label>
                <textarea
                  defaultValue={`${viralityScorecard.autoHookText} - Check out this moment! #gaming #streamly`}
                  rows={3}
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-xs text-slate-900 bg-white focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              {publishResult && (
                <div className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800">
                  {publishResult}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsPublishModalOpen(false)}
                  className="h-8 px-3 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handlePublish}
                  disabled={isPublishing}
                  className="h-8 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold flex items-center gap-1.5 shadow-xs disabled:opacity-50"
                >
                  {isPublishing ? "Publishing..." : "Confirm & Post"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ClipStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-xs text-slate-500">
          Loading Clip Studio...
        </div>
      }
    >
      <ClipStudioContent />
    </Suspense>
  );
}
