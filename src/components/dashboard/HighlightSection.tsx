"use client";

import { useState, useRef, useEffect, ChangeEvent } from "react";
import { formatSecondsToTime, HypeHighlight } from "@/lib/highlightDetector";
import type { FacecamPosition } from "@/types/caadpContracts";
import type { LayoutMode } from "@/lib/videoLayoutEngine";
import { SocialPublishModal } from "./SocialPublishModal";

interface HighlightSectionProps {
  onNotify?: (msg: string) => void;
}

interface VodEntry {
  id: string;
  filename: string;
  displayName: string;
  vodPath: string;
  durationSec: number;
  width: number;
  height: number;
}

function normalizeHighlight(raw: any, fallbackIdx: number): HypeHighlight {
  const startTime = typeof raw.startTime === "number" ? raw.startTime : 0;
  const endTime = typeof raw.endTime === "number" ? raw.endTime : startTime + 30;
  const duration = typeof raw.duration === "number" ? raw.duration : Math.max(1, endTime - startTime);
  const timestampRange =
    raw.timestampRange ||
    `${formatSecondsToTime(startTime)} - ${formatSecondsToTime(endTime)}`;
  const hypeReason =
    raw.hypeReason ||
    raw.reason ||
    "Engagement surge identified during stream highlight window";
  const hypeScore = typeof raw.hypeScore === "number" ? raw.hypeScore : 75;

  return {
    id: raw.id || `clip-${fallbackIdx + 1}`,
    title: raw.title || `Highlight Moment #${fallbackIdx + 1}`,
    startTime,
    endTime,
    duration,
    timestampRange,
    hypeReason,
    triggerSignals:
      Array.isArray(raw.triggerSignals) && raw.triggerSignals.length > 0
        ? raw.triggerSignals
        : ["AUDIO_ENERGY"],
    hypeScore,
    videoUrl: raw.videoUrl || "",
    thumbnailUrl: raw.thumbnailUrl,
    metrics: {
      peakMsgsPerSec: raw.metrics?.peakMsgsPerSec ?? 0,
      donationsInWindow: raw.metrics?.donationsInWindow ?? 0,
      donationSum: raw.metrics?.donationSum ?? 0,
      hasGoal: raw.metrics?.hasGoal ?? false,
    },
  };
}

export function HighlightSection({ onNotify }: HighlightSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Step 1: Source
  const [sourceMode, setSourceMode] = useState<"vod" | "url" | "chat">("vod");
  const [vods, setVods] = useState<VodEntry[]>([]);
  const [vodPath, setVodPath] = useState<string>("");
  const [streamUrl, setStreamUrl] = useState<string>("");
  const [rawChatLog, setRawChatLog] = useState<string>("");
  const [isUploading, setIsUploading] = useState<boolean>(false);

  // Step 2: Highlights
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [highlights, setHighlights] = useState<HypeHighlight[]>([]);
  const [activeHighlight, setActiveHighlight] = useState<HypeHighlight | null>(null);

  // Step 3: 9:16 Configuration
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("split");
  const [facecamPosition, setFacecamPosition] = useState<FacecamPosition>("top-right");
  const [captionsEnabled, setCaptionsEnabled] = useState<boolean>(false);

  // Step 4: Cut & Preview
  const [isCutting, setIsCutting] = useState<boolean>(false);
  const [cutClips, setCutClips] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [publishModalOpen, setPublishModalOpen] = useState<boolean>(false);

  const notify = (msg: string) => {
    if (onNotify) onNotify(msg);
  };

  const fetchVods = async () => {
    try {
      const res = await fetch("/api/stream/vods");
      const data = await res.json();
      if (res.ok && Array.isArray(data.vods)) {
        setVods(data.vods);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchVods();
  }, []);

  const handleVodUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setErrorMsg(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/stream/upload-vod", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Upload failed");
        return;
      }
      const nextPath = data.vodPath || data.videoPath;
      setVodPath(nextPath);
      notify(`Uploaded VOD: ${data.originalName || data.filename}`);
      fetchVods();
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to upload VOD.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setErrorMsg(null);
    try {
      const payload =
        sourceMode === "vod"
          ? { vodPath }
          : sourceMode === "url"
          ? { youtubeUrl: streamUrl.trim() }
          : { rawChatLog };

      const res = await fetch("/api/highlights/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.detail || data.error || `Analysis failed (${res.status})`);
        return;
      }

      const normalized = Array.isArray(data.highlights)
        ? data.highlights.map((h: any, idx: number) => normalizeHighlight(h, idx))
        : [];
      setHighlights(normalized);
      if (normalized.length > 0) {
        setActiveHighlight(normalized[0]);
      }
      notify(`Detected ${normalized.length} highlight moments`);
    } catch (err: any) {
      setErrorMsg(err?.message || "Highlight analysis failed.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCutVertical = async (clip: HypeHighlight) => {
    const targetVod = vodPath || clip.videoUrl;
    if (!targetVod || !targetVod.startsWith("/")) {
      setErrorMsg("Select or upload a local VOD in Step 1 to render a 9:16 MP4 clip.");
      return;
    }

    setIsCutting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/highlights/cut", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vodPath: targetVod,
          startTime: clip.startTime,
          duration: clip.duration,
          clipId: `${clip.id}_${layoutMode}_${facecamPosition}`,
          vertical: true,
          layoutMode,
          facecamPosition,
          captions: captionsEnabled
            ? { text: clip.title, presetId: "kinetic-bold-punch" }
            : false,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.detail || data.error || `Cut failed (${res.status})`);
        return;
      }

      setCutClips((prev) => ({ ...prev, [clip.id]: data.clipUrl }));
      notify(`Cut 9:16 clip: ${clip.title}`);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to cut vertical clip.");
    } finally {
      setIsCutting(false);
    }
  };

  const activeClipUrl = activeHighlight ? cutClips[activeHighlight.id] : "";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E4E4E7] dark:border-[#27272A]">
        <div>
          <h2 className="font-display text-lg uppercase tracking-[0.06em] text-[#09090B] dark:text-white flex items-center gap-2.5">
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-[#09090B] dark:text-white shrink-0"
              aria-hidden="true"
            >
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
            <span>AI Highlight Engine</span>
          </h2>
          <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA] mt-1">
            Extract viral moments from uploaded VODs, chat logs, or stream URLs and export 9:16 reels.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {(
            [
              { id: "vod", label: "Uploaded VOD" },
              { id: "url", label: "Stream URL" },
              { id: "chat", label: "Chat Log" },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setSourceMode(mode.id)}
              className={`h-7 px-2.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                sourceMode === mode.id
                  ? "bg-[#09090B] border-[#09090B] text-white dark:bg-white dark:border-white dark:text-[#09090B]"
                  : "bg-white border-[#E4E4E7] text-[#52525B] hover:bg-[#F4F4F5] dark:bg-[#18181B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:bg-[#27272A]"
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-lg border border-[#DC2626] dark:border-[#EF4444] bg-white dark:bg-[#18181B] flex items-center justify-between gap-3">
          <p className="font-sans text-xs text-[#DC2626] dark:text-[#EF4444]">{errorMsg}</p>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA] cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Step 1 & 2: Source + Detect */}
      <section className="rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-display text-xs uppercase tracking-wider text-[#09090B] dark:text-white">
            1. Select Stream &amp; Detect Moments
          </h3>
          <button
            type="button"
            disabled={
              isAnalyzing ||
              (sourceMode === "vod" && !vodPath) ||
              (sourceMode === "url" && !streamUrl.trim()) ||
              (sourceMode === "chat" && !rawChatLog.trim())
            }
            onClick={handleAnalyze}
            className="h-9 px-4 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40"
          >
            {isAnalyzing ? "Analyzing..." : "Auto-Detect Highlights"}
          </button>
        </div>

        {sourceMode === "vod" && (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B]">
              <div className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA]">
                {vodPath ? (
                  <span>
                    Selected: <span className="font-mono text-[#09090B] dark:text-white">{vodPath}</span>
                  </span>
                ) : (
                  "Upload a new MP4/WebM or pick an existing VOD below."
                )}
              </div>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/mp4,video/webm,.mp4,.webm"
                  onChange={handleVodUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="h-8 px-3 rounded-lg bg-white hover:bg-[#F4F4F5] border border-[#E4E4E7] text-[#09090B] dark:bg-[#18181B] dark:hover:bg-[#27272A] dark:border-[#27272A] dark:text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  {isUploading ? "Uploading..." : "Upload VOD"}
                </button>
              </div>
            </div>

            {vods.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {vods.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVodPath(v.vodPath)}
                    className={`h-7 px-2.5 rounded-md font-mono tabular-nums text-[11px] border transition-colors cursor-pointer ${
                      vodPath === v.vodPath
                        ? "bg-[#09090B] border-[#09090B] text-white dark:bg-white dark:border-white dark:text-[#09090B]"
                        : "bg-white border-[#E4E4E7] text-[#52525B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-[#A1A1AA]"
                    }`}
                  >
                    {v.filename} ({v.durationSec.toFixed(1)}s)
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {sourceMode === "url" && (
          <input
            type="url"
            value={streamUrl}
            onChange={(e) => setStreamUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className="w-full h-9 px-3 rounded-lg bg-white border border-[#E4E4E7] text-[#09090B] placeholder:text-[#71717A] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white text-xs focus:outline-none focus:border-[#09090B] dark:focus:border-white"
          />
        )}

        {sourceMode === "chat" && (
          <textarea
            rows={4}
            value={rawChatLog}
            onChange={(e) => setRawChatLog(e.target.value)}
            placeholder="[00:12:05] user1: INSANE CLUTCH!!&#10;[00:12:07] user2: NO WAY"
            className="w-full p-3 rounded-lg bg-white border border-[#E4E4E7] text-[#09090B] placeholder:text-[#71717A] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white font-mono text-xs focus:outline-none focus:border-[#09090B] dark:focus:border-white"
          />
        )}
      </section>

      {/* Step 3 & 4: Highlights Grid + 9:16 Export & Preview */}
      {highlights.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Highlight Cards */}
          <div className="lg:col-span-7 space-y-3">
            {highlights.map((item) => {
              const isSelected = activeHighlight?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setActiveHighlight(item)}
                  className={`p-4 rounded-xl border transition-colors cursor-pointer space-y-2 ${
                    isSelected
                      ? "border-[#09090B] bg-[#F4F4F5] dark:border-white dark:bg-[#27272A]"
                      : "border-[#E4E4E7] bg-white hover:bg-[#FAFAFA] dark:border-[#27272A] dark:bg-[#18181B] dark:hover:bg-[#27272A]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-sans text-sm font-semibold text-[#09090B] dark:text-white">
                      {item.title}
                    </h4>
                    <span className="font-mono tabular-nums text-xs px-2 py-0.5 rounded bg-white dark:bg-[#09090B] text-[#09090B] dark:text-white">
                      {item.hypeScore}/100
                    </span>
                  </div>
                  <div className="font-mono tabular-nums text-xs text-[#71717A]">
                    {item.timestampRange} ({item.duration}s)
                  </div>
                  <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA]">
                    {item.hypeReason}
                  </p>
                </div>
              );
            })}
          </div>

          {/* 9:16 Crop & Cut Panel */}
          <div className="lg:col-span-5 rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-5 space-y-4">
            <h3 className="font-display text-xs uppercase tracking-wider text-[#09090B] dark:text-white">
              Configure &amp; Cut 9:16 Reel
            </h3>

            <div className="flex flex-wrap gap-1.5">
              {(["split", "fill", "fit"] as LayoutMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setLayoutMode(mode)}
                  className={`h-7 px-2.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                    layoutMode === mode
                      ? "bg-[#09090B] border-[#09090B] text-white dark:bg-white dark:border-white dark:text-[#09090B]"
                      : "bg-white border-[#E4E4E7] text-[#52525B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-[#A1A1AA]"
                  }`}
                >
                  {mode === "split" ? "Split Facecam" : mode === "fill" ? "Center Fill" : "Fit"}
                </button>
              ))}
            </div>

            {layoutMode === "split" && (
              <div className="flex flex-wrap gap-1.5">
                {(["top-right", "bottom-right", "top-left", "bottom-left", "none"] as FacecamPosition[]).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => setFacecamPosition(pos)}
                    className={`h-7 px-2 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                      facecamPosition === pos
                        ? "bg-[#09090B] border-[#09090B] text-white dark:bg-white dark:border-white dark:text-[#09090B]"
                        : "bg-white border-[#E4E4E7] text-[#52525B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-[#A1A1AA]"
                    }`}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between">
              <span className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA]">
                Kinetic ASS Captions
              </span>
              <button
                type="button"
                onClick={() => setCaptionsEnabled((v) => !v)}
                className={`h-7 px-2.5 rounded-md text-xs font-semibold border cursor-pointer ${
                  captionsEnabled
                    ? "bg-[#09090B] border-[#09090B] text-white dark:bg-white dark:border-white dark:text-[#09090B]"
                    : "bg-white border-[#E4E4E7] text-[#52525B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-[#A1A1AA]"
                }`}
              >
                {captionsEnabled ? "ON" : "OFF"}
              </button>
            </div>

            {activeHighlight && (
              <button
                type="button"
                disabled={isCutting}
                onClick={() => handleCutVertical(activeHighlight)}
                className="w-full h-9 px-4 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40"
              >
                {isCutting ? "Rendering 9:16 MP4..." : "Cut 9:16 Reel"}
              </button>
            )}

            {activeClipUrl && (
              <div className="space-y-3 pt-2">
                <video
                  src={activeClipUrl}
                  controls
                  playsInline
                  className="w-full max-w-[220px] mx-auto aspect-[9/16] rounded bg-black object-contain"
                />
                <div className="flex gap-2">
                  <a
                    href={activeClipUrl}
                    download
                    className="flex-1 h-9 px-3 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold inline-flex items-center justify-center"
                  >
                    Download MP4
                  </a>
                  <button
                    type="button"
                    onClick={() => setPublishModalOpen(true)}
                    className="flex-1 h-9 px-3 rounded-lg bg-white hover:bg-[#F4F4F5] border border-[#E4E4E7] text-[#09090B] dark:bg-[#09090B] dark:hover:bg-[#27272A] dark:border-[#27272A] dark:text-white text-xs font-semibold cursor-pointer"
                  >
                    Publish
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {publishModalOpen && activeHighlight && (
        <SocialPublishModal
          isOpen={publishModalOpen}
          onClose={() => setPublishModalOpen(false)}
          clip={{
            id: activeHighlight.id,
            title: activeHighlight.title,
            duration: activeHighlight.duration,
            videoUrl: activeClipUrl || activeHighlight.videoUrl,
            videoSrc: activeClipUrl || activeHighlight.videoUrl,
            hypeScore: activeHighlight.hypeScore,
            timestampRange: activeHighlight.timestampRange,
          }}
        />
      )}
    </div>
  );
}

export default HighlightSection;
