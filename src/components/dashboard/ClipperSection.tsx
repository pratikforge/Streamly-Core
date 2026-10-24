"use client";

import { useState, useRef, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { formatSecondsToTime } from "@/lib/highlightDetector";
import { SocialPublishModal } from "./SocialPublishModal";

export interface ClipperSectionProps {
  initialVideoSrc?: string;
  initialTitle?: string;
  onNotify?: (msg: string) => void;
}

export function ClipperSection({
  initialVideoSrc = "",
  initialTitle = "",
  onNotify,
}: ClipperSectionProps) {
  const router = useRouter();

  // Playback & Video State
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [videoSrc, setVideoSrc] = useState<string>(initialVideoSrc);
  const [videoTitle, setVideoTitle] = useState<string>(initialTitle);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [aspectRatio, setAspectRatio] = useState<"9:16" | "16:9">("9:16");

  // Trim controls
  const [trimStart, setTrimStart] = useState<number>(0);
  const [trimEnd, setTrimEnd] = useState<number>(0);

  // Export State
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportComplete, setExportComplete] = useState<boolean>(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [publishModalOpen, setPublishModalOpen] = useState<boolean>(false);

  const togglePlay = () => {
    if (!videoRef.current || !videoSrc) return;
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
      if (trimEnd > 0 && videoRef.current.currentTime >= trimEnd) {
        videoRef.current.currentTime = trimStart;
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current && videoRef.current.duration) {
      const dur = Math.round(videoRef.current.duration);
      setDuration(dur);
      if (trimEnd === 0 || trimEnd > dur) {
        setTrimEnd(dur);
      }
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const blobUrl = URL.createObjectURL(file);
    setVideoSrc(blobUrl);
    setVideoTitle(file.name.replace(/\.[^/.]+$/, ""));
    setCurrentTime(0);
    setTrimStart(0);
    setTrimEnd(0);
    setExportError(null);
    if (onNotify) onNotify(`Loaded video: ${file.name}`);
  };

  const handleExportClip = async (isVertical: boolean) => {
    if (!videoSrc) {
      setExportError("Please upload or load a video before cutting clips.");
      return;
    }

    setIsExporting(true);
    setExportComplete(false);
    setExportError(null);

    const safeDuration = Math.max(1, trimEnd - trimStart);

    try {
      const response = await fetch("/api/highlights/cut", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clipId: `clipper-${Date.now()}`,
          vodPath: videoTitle ? `storage/vods/${videoTitle}.mp4` : undefined,
          startTime: trimStart,
          duration: safeDuration,
          vertical: isVertical,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setExportError(data.detail || data.error || `Export failed with HTTP ${response.status}`);
        return;
      }

      setExportComplete(true);
      if (onNotify) onNotify(`Exported ${isVertical ? "9:16 Vertical" : "16:9"} clip successfully`);
    } catch (err: any) {
      setExportError(err?.message || "Failed to communicate with video slicing service.");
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
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-900 dark:text-zinc-100" aria-hidden="true">
              <rect width="18" height="18" x="3" y="3" rx="2" />
              <path d="M7 3v18" />
              <path d="M3 7.5h4" />
              <path d="M3 12h18" />
              <path d="M3 16.5h4" />
              <path d="M17 3v18" />
              <path d="M17 7.5h4" />
              <path d="M17 16.5h4" />
            </svg>
            <span>Vertical Video Clipper &amp; Re-Framer</span>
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
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
              <path d="M12 18h.01" />
            </svg>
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
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect width="20" height="14" x="2" y="5" rx="2" />
              <line x1="2" x2="22" y1="10" y2="10" />
            </svg>
            <span>16:9 Landscape</span>
          </button>
        </div>
      </div>

      {/* Main Workspace: Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Video Preview Canvas / Empty Dropzone */}
        <div className="lg:col-span-7 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xs">
          <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
            <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
              {videoTitle || (videoSrc ? "Active Video" : "No Video Loaded")}
            </div>
            {videoSrc && duration > 0 && (
              <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                {formatSecondsToTime(currentTime)} / {formatSecondsToTime(duration)}
              </div>
            )}
          </div>

          <div className="relative bg-zinc-950 flex items-center justify-center min-h-[340px] sm:min-h-[420px] p-4">
            {videoSrc ? (
              aspectRatio === "9:16" ? (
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
                        {Math.max(1, trimEnd - trimStart)}s
                      </span>
                    </div>
                    <div className="bg-black/60 p-2.5 rounded-lg backdrop-blur-xs space-y-1">
                      <div className="text-xs font-bold text-white truncate">{videoTitle || "Untitled Clip"}</div>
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
              )
            ) : (
              /* Authentic High-Contrast Empty State Dropzone */
              <div className="w-full max-w-md p-8 flex flex-col items-center justify-center text-center space-y-4 text-zinc-400">
                <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300">
                  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" x2="12" y1="3" y2="15" />
                  </svg>
                </div>
                <div className="space-y-1.5">
                  <div className="text-sm font-semibold text-white">No Video Recording Loaded</div>
                  <p className="text-xs text-zinc-400 leading-relaxed max-w-xs">
                    Import an MP4/WebM stream recording or select an AI-extracted moment from the Highlights tab to begin trimming.
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/mp4,video/webm"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-9 px-4 rounded-lg bg-zinc-100 hover:bg-white text-zinc-900 text-xs font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" x2="12" y1="3" y2="15" />
                  </svg>
                  <span>Upload Video File</span>
                </button>
              </div>
            )}

            {/* Play Button Overlay (when video is loaded) */}
            {videoSrc && !isPlaying && (
              <button
                type="button"
                onClick={togglePlay}
                className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/30 transition-colors group cursor-pointer"
                aria-label="Play video"
              >
                <div className="w-14 h-14 rounded-full bg-white/90 text-zinc-900 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" className="ml-0.5 text-zinc-900" aria-hidden="true">
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </svg>
                </div>
              </button>
            )}

            {/* Audio Mute Button */}
            {videoSrc && (
              <button
                type="button"
                onClick={() => setIsMuted(!isMuted)}
                className="absolute bottom-4 right-4 p-2 rounded-lg bg-black/60 hover:bg-black/80 text-white text-xs flex items-center gap-1.5 backdrop-blur-xs transition-colors cursor-pointer"
                aria-label="Toggle mute"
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

          {/* Scrubber Bar */}
          {videoSrc && duration > 0 && (
            <div className="px-5 py-3.5 bg-zinc-50 dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={togglePlay}
                className="h-8 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              >
                {isPlaying ? (
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                    <rect x="6" y="4" width="4" height="16" />
                    <rect x="14" y="4" width="4" height="16" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </svg>
                )}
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
          )}
        </div>

        {/* Right: Trimming Timeline & Export Controls */}
        <div className="lg:col-span-5 space-y-4">
          {/* Trimming Card */}
          <div className="p-5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-700 dark:text-zinc-300" aria-hidden="true">
                  <line x1="4" x2="20" y1="21" y2="21" />
                  <line x1="4" x2="20" y1="14" y2="14" />
                  <line x1="4" x2="20" y1="7" y2="7" />
                  <circle cx="14" cy="7" r="2" />
                  <circle cx="8" cy="14" r="2" />
                  <circle cx="16" cy="21" r="2" />
                </svg>
                <span>Timeline Trim &amp; Bounds</span>
              </h3>
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-indigo-50 dark:bg-zinc-800 text-indigo-700 dark:text-zinc-300 border border-indigo-200 dark:border-zinc-700">
                Duration: {duration > 0 ? Math.max(1, trimEnd - trimStart) : 0}s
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
                  disabled={!videoSrc || duration === 0}
                  onChange={(e) => setTrimStart(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer disabled:opacity-40"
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
                  max={Math.max(1, duration)}
                  value={trimEnd}
                  disabled={!videoSrc || duration === 0}
                  onChange={(e) => setTrimEnd(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer disabled:opacity-40"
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
              Export &amp; Delivery
            </h3>

            {exportError && (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs">
                <div className="font-semibold">Export Failed</div>
                <div className="text-[11px] mt-0.5">{exportError}</div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleExportClip(aspectRatio === "9:16")}
                disabled={isExporting || !videoSrc}
                className="h-9 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" x2="12" y1="15" y2="3" />
                </svg>
                <span>{isExporting ? "Rendering..." : exportComplete ? "Saved!" : "Download MP4"}</span>
              </button>

              <button
                type="button"
                onClick={() => setPublishModalOpen(true)}
                disabled={!videoSrc}
                className="h-9 px-3 rounded-lg bg-indigo-50 dark:bg-zinc-800 hover:bg-indigo-100 dark:hover:bg-zinc-700 text-indigo-700 dark:text-zinc-200 border border-indigo-200 dark:border-zinc-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
                <span>Publish Clip</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => router.push("/clip-studio")}
              className="w-full h-9 px-3 rounded-lg bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            >
              <span>Open in Full Clip Studio Workstation</span>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-500" aria-hidden="true">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Social Publish Modal */}
      {publishModalOpen && videoSrc && (
        <SocialPublishModal
          isOpen={publishModalOpen}
          onClose={() => setPublishModalOpen(false)}
          clip={{
            id: `clip-custom-${Date.now()}`,
            title: videoTitle || "Custom Highlight",
            duration: Math.max(1, trimEnd - trimStart),
            videoSrc,
            timestampRange: `${formatSecondsToTime(trimStart)} - ${formatSecondsToTime(trimEnd)}`,
            autoHookText: videoTitle,
          }}
        />
      )}
    </div>
  );
}

export default ClipperSection;
