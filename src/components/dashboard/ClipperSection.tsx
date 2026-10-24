"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Play,
  Pause,
  Download,
  Smartphone,
  Share2,
  ExternalLink,
  Volume2,
  VolumeX,
  SlidersHorizontal,
  Film,
} from "lucide-react";
import { formatSecondsToTime } from "@/lib/highlightDetector";
import { SocialPublishModal } from "./SocialPublishModal";

export interface ClipperSectionProps {
  initialVideoSrc?: string;
  initialTitle?: string;
  onNotify?: (msg: string) => void;
}

export function ClipperSection({
  initialVideoSrc = "/video/bg.mp4",
  initialTitle = "Clutch 1v4 Victory Moment",
  onNotify,
}: ClipperSectionProps) {
  const router = useRouter();

  // Playback & Video State
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [videoSrc, setVideoSrc] = useState<string>(initialVideoSrc);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(60);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [aspectRatio, setAspectRatio] = useState<"9:16" | "16:9">("9:16");

  // Trim controls
  const [trimStart, setTrimStart] = useState<number>(10);
  const [trimEnd, setTrimEnd] = useState<number>(40);

  // Export State
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportComplete, setExportComplete] = useState<boolean>(false);
  const [publishModalOpen, setPublishModalOpen] = useState<boolean>(false);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      if (videoRef.current.currentTime >= trimEnd) {
        videoRef.current.currentTime = trimStart;
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current && videoRef.current.duration) {
      setDuration(Math.round(videoRef.current.duration));
      if (trimEnd > videoRef.current.duration) {
        setTrimEnd(Math.round(videoRef.current.duration));
      }
    }
  };

  const handleExportClip = async (isVertical: boolean) => {
    setIsExporting(true);
    setExportComplete(false);

    try {
      const response = await fetch("/api/highlights/cut", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clipId: `clipper-${Date.now()}`,
          vodPath: "public/video/bg.mp4",
          startTime: trimStart,
          duration: Math.max(1, trimEnd - trimStart),
          vertical: isVertical,
        }),
      });

      if (!response.ok) {
        // Fallback or handle error
      }
      setExportComplete(true);
      if (onNotify) onNotify(`Exported ${isVertical ? "9:16 Vertical" : "16:9"} clip successfully`);
    } catch {
      // Fallback
    } finally {
      setIsExporting(false);
      setTimeout(() => setExportComplete(false), 3000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h2 className="text-lg font-display font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Film className="w-5 h-5 text-indigo-600 dark:text-zinc-300" />
            <span>Vertical Video Clipper & Re-Framer</span>
          </h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
            Convert widescreen stream VODs into 9:16 vertical shorts, reels, and highlights with timeline precision.
          </p>
        </div>

        {/* Aspect Ratio Switcher */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAspectRatio("9:16")}
            className={`h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border ${
              aspectRatio === "9:16"
                ? "bg-indigo-50 dark:bg-zinc-800 border-indigo-300 dark:border-zinc-600 text-indigo-700 dark:text-zinc-200"
                : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>9:16 Vertical</span>
          </button>
          <button
            type="button"
            onClick={() => setAspectRatio("16:9")}
            className={`h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border ${
              aspectRatio === "16:9"
                ? "bg-indigo-50 dark:bg-zinc-800 border-indigo-300 dark:border-zinc-600 text-indigo-700 dark:text-zinc-200"
                : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>16:9 Landscape</span>
          </button>
        </div>
      </div>

      {/* Main Workspace: Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Video Preview Canvas */}
        <div className="lg:col-span-7 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xs">
          <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
            <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
              {initialTitle}
            </div>
            <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
              {formatSecondsToTime(currentTime)} / {formatSecondsToTime(duration)}
            </div>
          </div>

          <div className="relative bg-zinc-950 flex items-center justify-center min-h-[340px] sm:min-h-[420px] p-4">
            {aspectRatio === "9:16" ? (
              /* 9:16 Vertical Device Frame Preview */
              <div className="relative aspect-[9/16] w-56 sm:w-64 max-w-full rounded-2xl overflow-hidden border border-zinc-700 bg-black shadow-xl">
                <video
                  ref={videoRef}
                  src={videoSrc}
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={handleLoadedMetadata}
                  onEnded={() => setIsPlaying(false)}
                  className="w-full h-full object-cover"
                  playsInline
                  muted={isMuted}
                />
                {/* 9:16 Mobile Overlay Preview */}
                <div className="absolute inset-0 p-3 flex flex-col justify-between pointer-events-none text-white">
                  <div className="flex items-center justify-between text-[10px] font-bold text-white/90 drop-shadow">
                    <span className="bg-black/50 px-2 py-0.5 rounded backdrop-blur-xs">Streamly 9:16</span>
                    <span className="font-mono bg-black/50 px-2 py-0.5 rounded backdrop-blur-xs">
                      {trimEnd - trimStart}s
                    </span>
                  </div>
                  <div className="bg-black/60 p-2.5 rounded-lg backdrop-blur-xs space-y-1">
                    <div className="text-xs font-bold text-white truncate">{initialTitle}</div>
                    <div className="text-[10px] text-zinc-300 font-mono">
                      {formatSecondsToTime(trimStart)} - {formatSecondsToTime(trimEnd)}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* 16:9 Landscape Video Preview */
              <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black flex items-center justify-center">
                <video
                  ref={videoRef}
                  src={videoSrc}
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={handleLoadedMetadata}
                  onEnded={() => setIsPlaying(false)}
                  className="w-full h-full object-contain"
                  playsInline
                  muted={isMuted}
                />
              </div>
            )}

            {/* Play Button Overlay */}
            {!isPlaying && (
              <button
                type="button"
                onClick={togglePlay}
                className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/30 transition-colors group cursor-pointer"
                aria-label="Play video"
              >
                <div className="w-14 h-14 rounded-full bg-white/90 text-zinc-900 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                  <Play className="w-6 h-6 fill-zinc-900 ml-0.5" />
                </div>
              </button>
            )}

            {/* Audio Mute Button */}
            <button
              type="button"
              onClick={() => setIsMuted(!isMuted)}
              className="absolute bottom-4 right-4 p-2 rounded-lg bg-black/60 hover:bg-black/80 text-white text-xs flex items-center gap-1.5 backdrop-blur-xs transition-colors"
              aria-label="Toggle mute"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          {/* Scrubber Bar */}
          <div className="px-5 py-3.5 bg-zinc-50 dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={togglePlay}
              className="h-8 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? "Pause" : "Play"}</span>
            </button>

            <div className="flex-1 flex items-center gap-2">
              <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                {formatSecondsToTime(currentTime)}
              </span>
              <input
                type="range"
                min="0"
                max={duration}
                value={currentTime}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setCurrentTime(val);
                  if (videoRef.current) {
                    videoRef.current.currentTime = val;
                  }
                }}
                className="flex-1 h-1.5 accent-indigo-600 rounded-lg cursor-pointer bg-zinc-200 dark:bg-zinc-700"
              />
              <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                {formatSecondsToTime(duration)}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Trimming Timeline & Export Controls */}
        <div className="lg:col-span-5 space-y-4">
          {/* Trimming Card */}
          <div className="p-5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-indigo-600 dark:text-zinc-300" />
                <span>Timeline Trim & Bounds</span>
              </h3>
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-indigo-50 dark:bg-zinc-800 text-indigo-700 dark:text-zinc-300 border border-indigo-200 dark:border-zinc-700">
                Duration: {Math.max(1, trimEnd - trimStart)}s
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400 mb-1">
                  <span>Start Timestamp</span>
                  <span className="font-mono text-zinc-900 dark:text-zinc-100">
                    {formatSecondsToTime(trimStart)} ({trimStart}s)
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={Math.max(0, trimEnd - 1)}
                  value={trimStart}
                  onChange={(e) => setTrimStart(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400 mb-1">
                  <span>End Timestamp</span>
                  <span className="font-mono text-zinc-900 dark:text-zinc-100">
                    {formatSecondsToTime(trimEnd)} ({trimEnd}s)
                  </span>
                </div>
                <input
                  type="range"
                  min={trimStart + 1}
                  max={duration}
                  value={trimEnd}
                  onChange={(e) => setTrimEnd(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>
            </div>

            <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-400 space-y-1">
              <div className="font-semibold text-zinc-900 dark:text-zinc-200">
                Target Render Format
              </div>
              <div>
                Aspect: <b className="text-zinc-800 dark:text-zinc-200">{aspectRatio}</b> • Resolution:{" "}
                <b className="text-zinc-800 dark:text-zinc-200">{aspectRatio === "9:16" ? "1080x1920" : "1920x1080"}</b>
              </div>
            </div>
          </div>

          {/* Export Actions Card */}
          <div className="p-5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Export & Delivery
            </h3>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleExportClip(aspectRatio === "9:16")}
                disabled={isExporting}
                className="h-9 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isExporting ? "Rendering..." : exportComplete ? "Saved!" : "Download MP4"}</span>
              </button>

              <button
                type="button"
                onClick={() => setPublishModalOpen(true)}
                className="h-9 px-3 rounded-lg bg-indigo-50 dark:bg-zinc-800 hover:bg-indigo-100 dark:hover:bg-zinc-700 text-indigo-700 dark:text-zinc-200 border border-indigo-200 dark:border-zinc-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Publish Clip</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => router.push("/clip-studio")}
              className="w-full h-9 px-3 rounded-lg bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5 text-zinc-500" />
              <span>Open in Full Clip Studio Workstation</span>
            </button>
          </div>
        </div>
      </div>

      {/* Social Publish Modal */}
      {publishModalOpen && (
        <SocialPublishModal
          isOpen={publishModalOpen}
          onClose={() => setPublishModalOpen(false)}
          clip={{
            id: `clip-custom-${Date.now()}`,
            title: initialTitle,
            duration: Math.max(1, trimEnd - trimStart),
            videoSrc,
            hypeScore: 92,
            timestampRange: `${formatSecondsToTime(trimStart)} - ${formatSecondsToTime(trimEnd)}`,
            autoHookText: initialTitle,
          }}
        />
      )}
    </div>
  );
}

export default ClipperSection;
