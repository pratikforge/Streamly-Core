"use client";

import { useState, useRef, useEffect, ChangeEvent } from "react";
import { formatSecondsToTime } from "@/lib/highlightDetector";
import type { FacecamPosition } from "@/types/caadpContracts";
import type { LayoutMode } from "@/lib/videoLayoutEngine";
import { SocialPublishModal } from "./SocialPublishModal";

export interface ClipperSectionProps {
  initialVideoSrc?: string;
  initialTitle?: string;
  onNotify?: (msg: string) => void;
}

interface VodItem {
  id: string;
  filename: string;
  displayName: string;
  vodPath: string;
  url: string;
  fileSizeBytes: number;
  durationSec: number;
  width: number;
  height: number;
  uploadedAt: string;
}

interface DetectedHighlight {
  id: string;
  title: string;
  startTime: number;
  endTime: number;
  duration: number;
  timestampRange: string;
  hypeReason: string;
  hypeScore: number;
  triggerSignals: string[];
  suggestedFacecam?: FacecamPosition;
  scorecard?: {
    compositeScore: number;
    hookScore: number;
    pacingScore: number;
    payoffScore: number;
    autoHookText?: string;
  };
}

interface CutClipResult {
  clipUrl: string;
  status: string;
  duration: number;
  isVertical: boolean;
  layoutMode: LayoutMode;
  facecamPosition: FacecamPosition;
  width: number;
  height: number;
}

const FACECAM_POSITIONS: Array<{ id: FacecamPosition; label: string }> = [
  { id: "top-right", label: "Top Right" },
  { id: "bottom-right", label: "Bottom Right" },
  { id: "top-left", label: "Top Left" },
  { id: "bottom-left", label: "Bottom Left" },
  { id: "none", label: "None" },
];

const LAYOUT_MODES: Array<{ id: LayoutMode; label: string; desc: string }> = [
  { id: "split", label: "Split Facecam", desc: "1080x640 facecam + 1080x1280 gameplay" },
  { id: "fill", label: "Center Fill", desc: "Smart 9:16 center/centroid crop" },
  { id: "fit", label: "Fit", desc: "Clean 16:9 letterbox in 1080x1920" },
];

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 MB";
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ClipperSection({
  initialVideoSrc = "",
  initialTitle = "",
  onNotify,
}: ClipperSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Step 1: Select Stream / VOD
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(1);
  const [sourceTab, setSourceTab] = useState<"upload" | "library" | "url">("upload");
  const [vods, setVods] = useState<VodItem[]>([]);
  const [isLoadingVods, setIsLoadingVods] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [vodPath, setVodPath] = useState<string>(initialVideoSrc);
  const [vodTitle, setVodTitle] = useState<string>(initialTitle);
  const [vodMeta, setVodMeta] = useState<{ duration: number; width: number; height: number }>({
    duration: 0,
    width: 1920,
    height: 1080,
  });
  const [streamUrl, setStreamUrl] = useState<string>("");

  // Step 2: Auto-Detect Best Moments
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [highlights, setHighlights] = useState<DetectedHighlight[]>([]);
  const [selectedHighlight, setSelectedHighlight] = useState<DetectedHighlight | null>(null);

  // Step 3: Configure 9:16 Reel & Facecam Crop
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("split");
  const [facecamPosition, setFacecamPosition] = useState<FacecamPosition>("top-right");
  const [captionsEnabled, setCaptionsEnabled] = useState<boolean>(false);
  const [trimStart, setTrimStart] = useState<number>(0);
  const [trimDuration, setTrimDuration] = useState<number>(15);

  // Step 4: Cut & Preview Real 9:16 MP4
  const [isCutting, setIsCutting] = useState<boolean>(false);
  const [cutResult, setCutResult] = useState<CutClipResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [publishModalOpen, setPublishModalOpen] = useState<boolean>(false);

  const loadVods = async () => {
    setIsLoadingVods(true);
    try {
      const res = await fetch("/api/stream/vods");
      const data = await res.json();
      if (res.ok && Array.isArray(data.vods)) {
        setVods(data.vods);
      }
    } catch {
      // ignore initial list failure
    } finally {
      setIsLoadingVods(false);
    }
  };

  useEffect(() => {
    loadVods();
  }, []);

  const notify = (msg: string) => {
    if (onNotify) onNotify(msg);
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setErrorMsg(null);
    setCutResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/stream/upload-vod", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || `Upload failed with HTTP ${res.status}`);
        return;
      }

      const uploadedPath = data.vodPath || data.videoPath;
      setVodPath(uploadedPath);
      setVodTitle(data.originalName || data.filename);
      setVodMeta({
        duration: Number(data.duration) || 0,
        width: Number(data.width) || 1920,
        height: Number(data.height) || 1080,
      });
      setTrimStart(0);
      setTrimDuration(Math.min(30, Math.max(1, Math.round(Number(data.duration) || 15))));
      setActiveStep(2);
      notify(`Uploaded VOD: ${data.originalName || data.filename}`);
      loadVods();
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to upload VOD.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSelectExistingVod = (vod: VodItem) => {
    setVodPath(vod.vodPath);
    setVodTitle(vod.displayName);
    setVodMeta({
      duration: vod.durationSec,
      width: vod.width || 1920,
      height: vod.height || 1080,
    });
    setTrimStart(0);
    setTrimDuration(Math.min(30, Math.max(1, Math.round(vod.durationSec || 15))));
    setErrorMsg(null);
    setCutResult(null);
    setActiveStep(2);
    notify(`Selected VOD: ${vod.displayName}`);
  };

  const handleAnalyzeMoments = async () => {
    if (!vodPath && !streamUrl.trim()) {
      setErrorMsg("Select or upload a VOD, or enter a stream URL first.");
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg(null);
    try {
      const payload = vodPath
        ? { vodPath }
        : { youtubeUrl: streamUrl.trim() };

      const res = await fetch("/api/highlights/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.detail || data.error || `Analysis failed with HTTP ${res.status}`);
        return;
      }

      const list: DetectedHighlight[] = Array.isArray(data.highlights) ? data.highlights : [];
      setHighlights(list);
      if (list.length > 0) {
        const best = list[0];
        setSelectedHighlight(best);
        setTrimStart(best.startTime);
        setTrimDuration(Math.min(60, Math.max(1, Math.round(best.duration))));
        if (best.suggestedFacecam) {
          setFacecamPosition(best.suggestedFacecam);
        }
        setActiveStep(3);
      }
      notify(`Detected ${list.length} highlight moments`);
    } catch (err: any) {
      setErrorMsg(err?.message || "Highlight analysis failed.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectHighlight = (item: DetectedHighlight) => {
    setSelectedHighlight(item);
    setTrimStart(item.startTime);
    setTrimDuration(Math.min(60, Math.max(1, Math.round(item.duration))));
    if (item.suggestedFacecam) {
      setFacecamPosition(item.suggestedFacecam);
    }
    setActiveStep(3);
  };

  const handleCutReel = async () => {
    if (!vodPath) {
      setErrorMsg("Local uploaded VOD required for FFmpeg 9:16 cutting.");
      return;
    }

    setIsCutting(true);
    setErrorMsg(null);

    try {
      const clipId = `reel_${Date.now()}_${layoutMode}`;
      const res = await fetch("/api/highlights/cut", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vodPath,
          startTime: trimStart,
          duration: trimDuration,
          clipId,
          vertical: true,
          layoutMode,
          facecamPosition,
          captions: captionsEnabled
            ? {
                text: selectedHighlight?.title || vodTitle || "Streamly Highlight",
                presetId: "kinetic-bold-punch",
              }
            : false,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.detail || data.error || `Cut failed with HTTP ${res.status}`);
        return;
      }

      setCutResult(data);
      setActiveStep(4);
      notify("9:16 MP4 reel generated");
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to cut 9:16 reel.");
    } finally {
      setIsCutting(false);
    }
  };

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
              <rect width="14" height="20" x="5" y="2" rx="2" />
              <line x1="5" x2="19" y1="8" y2="8" />
            </svg>
            <span>9:16 Clip Studio</span>
          </h2>
          <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA] mt-1">
            Upload stream VODs, detect peak moments, configure facecam split layout, and export 1080x1920 MP4 reels.
          </p>
        </div>

        {/* 4-Step Progress Indicator */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { num: 1 as const, label: "1. Stream" },
            { num: 2 as const, label: "2. Moments" },
            { num: 3 as const, label: "3. Crop" },
            { num: 4 as const, label: "4. Export" },
          ].map((step) => {
            const isActive = activeStep === step.num;
            return (
              <button
                key={step.num}
                type="button"
                onClick={() => setActiveStep(step.num)}
                className={`h-7 px-2.5 rounded-md font-display text-[11px] uppercase tracking-wider border transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#09090B] border-[#09090B] text-white dark:bg-white dark:border-white dark:text-[#09090B]"
                    : "bg-white border-[#E4E4E7] text-[#52525B] hover:bg-[#F4F4F5] dark:bg-[#18181B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:bg-[#27272A]"
                }`}
              >
                {step.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Error Banner */}
      {errorMsg && (
        <div className="p-3 rounded-lg border border-[#DC2626] dark:border-[#EF4444] bg-white dark:bg-[#18181B] flex items-center justify-between gap-3">
          <p className="font-sans text-xs text-[#DC2626] dark:text-[#EF4444]">
            {errorMsg}
          </p>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Step 1: Select Stream */}
      <section className="rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xs uppercase tracking-wider text-[#09090B] dark:text-white">
              Step 1: Select Stream Source
            </h3>
            <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA] mt-0.5">
              {vodPath ? (
                <span>
                  Active VOD: <span className="font-mono tabular-nums text-[#09090B] dark:text-white">{vodTitle || vodPath}</span>
                  {vodMeta.duration > 0 && (
                    <span className="font-mono tabular-nums ml-2">
                      ({vodMeta.width}x{vodMeta.height}, {vodMeta.duration.toFixed(1)}s)
                    </span>
                  )}
                </span>
              ) : (
                "Upload an MP4/WebM recording, pick from uploaded VODs, or paste a stream URL."
              )}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {(["upload", "library", "url"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setSourceTab(tab)}
                className={`h-7 px-2.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                  sourceTab === tab
                    ? "bg-[#09090B] border-[#09090B] text-white dark:bg-white dark:border-white dark:text-[#09090B]"
                    : "bg-white border-[#E4E4E7] text-[#52525B] hover:bg-[#F4F4F5] dark:bg-[#18181B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:bg-[#27272A]"
                }`}
              >
                {tab === "upload" ? "Upload VOD" : tab === "library" ? `Library (${vods.length})` : "Stream URL"}
              </button>
            ))}
          </div>
        </div>

        {sourceTab === "upload" && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B]">
            <div className="space-y-1">
              <p className="font-sans text-xs font-medium text-[#09090B] dark:text-white">
                Upload local MP4 or WebM stream VOD (max 100MB)
              </p>
              <p className="font-sans text-xs text-[#71717A]">
                Automatically probed with ffprobe for exact resolution and duration.
              </p>
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/webm,.mp4,.webm"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                className="h-9 px-4 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
              >
                {isUploading ? "Uploading..." : "Choose MP4 / WebM"}
              </button>
            </div>
          </div>
        )}

        {sourceTab === "library" && (
          <div className="space-y-2">
            {isLoadingVods ? (
              <p className="font-sans text-xs text-[#71717A]">Loading uploaded VODs...</p>
            ) : vods.length === 0 ? (
              <p className="font-sans text-xs text-[#71717A]">
                No uploaded VODs found in public/uploads/vods yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {vods.map((vod) => {
                  const isSelected = vodPath === vod.vodPath;
                  return (
                    <button
                      key={vod.id}
                      type="button"
                      onClick={() => handleSelectExistingVod(vod)}
                      className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                        isSelected
                          ? "border-[#09090B] bg-[#F4F4F5] dark:border-white dark:bg-[#27272A]"
                          : "border-[#E4E4E7] bg-white hover:bg-[#FAFAFA] dark:border-[#27272A] dark:bg-[#09090B] dark:hover:bg-[#27272A]"
                      }`}
                    >
                      <div className="font-sans text-xs font-semibold text-[#09090B] dark:text-white truncate">
                        {vod.displayName}
                      </div>
                      <div className="font-mono tabular-nums text-[11px] text-[#71717A] mt-1 flex items-center gap-3">
                        <span>{vod.width}x{vod.height}</span>
                        <span>{vod.durationSec.toFixed(1)}s</span>
                        <span>{formatBytes(vod.fileSizeBytes)}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {sourceTab === "url" && (
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={streamUrl}
              onChange={(e) => setStreamUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="flex-1 h-9 px-3 rounded-lg bg-white border border-[#E4E4E7] text-[#09090B] placeholder:text-[#71717A] focus:border-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:focus:border-white text-xs focus:outline-none"
            />
            <button
              type="button"
              onClick={async () => {
                setVodPath("");
                const trimmedUrl = streamUrl.trim();
                if (trimmedUrl && (trimmedUrl.includes("youtube.com") || trimmedUrl.includes("youtu.be"))) {
                  try {
                    const ytRes = await fetch(`/api/youtube/channel?url=${encodeURIComponent(trimmedUrl)}`);
                    if (ytRes.ok) {
                      const ytData = await ytRes.json();
                      if (ytData?.title) {
                        setVodTitle(ytData.title);
                        notify(`Connected YouTube stream: ${ytData.title}`);
                      }
                    }
                  } catch {
                    // Continue to highlight analysis
                  }
                }
                setActiveStep(2);
                handleAnalyzeMoments();
              }}
              className="h-9 px-4 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors cursor-pointer"
            >
              Connect &amp; Analyze
            </button>
          </div>
        )}
      </section>

      {/* Step 2: Auto-Detect Best Moments */}
      <section className="rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xs uppercase tracking-wider text-[#09090B] dark:text-white">
              Step 2: Auto-Detect Best Moments
            </h3>
            <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA] mt-0.5">
              Analyzes audio energy spikes, scene transitions, and 3-act virality score.
            </p>
          </div>
          <button
            type="button"
            disabled={isAnalyzing || (!vodPath && !streamUrl.trim())}
            onClick={handleAnalyzeMoments}
            className="h-9 px-4 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40"
          >
            {isAnalyzing ? "Detecting..." : "Detect Best Moments"}
          </button>
        </div>

        {highlights.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {highlights.map((item) => {
              const isSelected = selectedHighlight?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectHighlight(item)}
                  className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer space-y-2 ${
                    isSelected
                      ? "border-[#09090B] bg-[#F4F4F5] dark:border-white dark:bg-[#27272A]"
                      : "border-[#E4E4E7] bg-white hover:bg-[#FAFAFA] dark:border-[#27272A] dark:bg-[#09090B] dark:hover:bg-[#27272A]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-sans text-xs font-semibold text-[#09090B] dark:text-white">
                      {item.title}
                    </span>
                    <span className="font-mono tabular-nums text-[11px] px-2 py-0.5 rounded bg-[#FAFAFA] dark:bg-[#18181B] text-[#09090B] dark:text-white shrink-0">
                      {item.hypeScore}/100
                    </span>
                  </div>
                  <div className="font-mono tabular-nums text-[11px] text-[#71717A]">
                    {item.timestampRange} ({item.duration}s)
                  </div>
                  <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA] line-clamp-2">
                    {item.hypeReason}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Step 3: Configure 9:16 Reel & Facecam Crop */}
      <section className="rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-5 space-y-5">
        <div>
          <h3 className="font-display text-xs uppercase tracking-wider text-[#09090B] dark:text-white">
            Step 3: Configure 9:16 Reel &amp; Facecam Crop
          </h3>
          <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA] mt-0.5">
            Choose layout framing, facecam corner, trim range, and burned-in kinetic captions.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls */}
          <div className="lg:col-span-7 space-y-4">
            {/* Layout Mode */}
            <div className="space-y-2">
              <label className="font-sans text-xs font-semibold text-[#09090B] dark:text-white block">
                Layout Mode
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {LAYOUT_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setLayoutMode(m.id)}
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      layoutMode === m.id
                        ? "bg-[#09090B] border-[#09090B] text-white dark:bg-white dark:border-white dark:text-[#09090B]"
                        : "bg-white border-[#E4E4E7] text-[#09090B] hover:bg-[#F4F4F5] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:hover:bg-[#27272A]"
                    }`}
                  >
                    <div className="font-sans text-xs font-semibold">{m.label}</div>
                    <div
                      className={`font-sans text-[11px] mt-0.5 ${
                        layoutMode === m.id
                          ? "text-[#D4D4D8] dark:text-[#52525B]"
                          : "text-[#71717A]"
                      }`}
                    >
                      {m.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Facecam Corner */}
            {layoutMode === "split" && (
              <div className="space-y-2">
                <label className="font-sans text-xs font-semibold text-[#09090B] dark:text-white block">
                  Facecam Corner
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {FACECAM_POSITIONS.map((pos) => (
                    <button
                      key={pos.id}
                      type="button"
                      onClick={() => setFacecamPosition(pos.id)}
                      className={`h-7 px-2.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                        facecamPosition === pos.id
                          ? "bg-[#09090B] border-[#09090B] text-white dark:bg-white dark:border-white dark:text-[#09090B]"
                          : "bg-white border-[#E4E4E7] text-[#52525B] hover:bg-[#F4F4F5] dark:bg-[#09090B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:bg-[#27272A]"
                      }`}
                    >
                      {pos.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Trim Range */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-sans text-xs font-medium text-[#52525B] dark:text-[#A1A1AA] block">
                  Start (sec)
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={trimStart}
                  onChange={(e) => setTrimStart(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full h-9 px-3 rounded-lg bg-white border border-[#E4E4E7] text-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white font-mono tabular-nums text-xs focus:outline-none focus:border-[#09090B] dark:focus:border-white"
                />
              </div>
              <div className="space-y-1">
                <label className="font-sans text-xs font-medium text-[#52525B] dark:text-[#A1A1AA] block">
                  Duration (1-60s)
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  step={1}
                  value={trimDuration}
                  onChange={(e) =>
                    setTrimDuration(Math.min(60, Math.max(1, Number(e.target.value) || 1)))
                  }
                  className="w-full h-9 px-3 rounded-lg bg-white border border-[#E4E4E7] text-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white font-mono tabular-nums text-xs focus:outline-none focus:border-[#09090B] dark:focus:border-white"
                />
              </div>
            </div>

            {/* Captions Toggle */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B]">
              <div>
                <div className="font-sans text-xs font-semibold text-[#09090B] dark:text-white">
                  Kinetic ASS Captions
                </div>
                <div className="font-sans text-[11px] text-[#71717A]">
                  Burn word-synced karaoke captions via subtitleEngine.ts
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={captionsEnabled}
                onClick={() => setCaptionsEnabled((v) => !v)}
                className={`h-7 px-3 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                  captionsEnabled
                    ? "bg-[#09090B] border-[#09090B] text-white dark:bg-white dark:border-white dark:text-[#09090B]"
                    : "bg-white border-[#E4E4E7] text-[#52525B] dark:bg-[#18181B] dark:border-[#27272A] dark:text-[#A1A1AA]"
                }`}
              >
                {captionsEnabled ? "ON" : "OFF"}
              </button>
            </div>
          </div>

          {/* Visual 9:16 Crop Preview */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center p-4 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B]">
            <div className="font-mono tabular-nums text-[11px] text-[#71717A] mb-2">
              9:16 PREVIEW (1080x1920)
            </div>
            <div className="w-[144px] h-[256px] rounded-md border border-[#D4D4D8] dark:border-[#3F3F46] bg-black overflow-hidden flex flex-col">
              {layoutMode === "split" && (
                <>
                  <div className="h-[33.33%] bg-[#27272A] flex flex-col items-center justify-center p-1 text-center">
                    <span className="font-display text-[9px] uppercase tracking-wider text-white">
                      Facecam
                    </span>
                    <span className="font-mono text-[9px] text-[#D4D4D8]">
                      {facecamPosition}
                    </span>
                  </div>
                  <div className="h-[66.67%] bg-[#09090B] flex flex-col items-center justify-center p-1 text-center">
                    <span className="font-display text-[9px] uppercase tracking-wider text-white">
                      Gameplay
                    </span>
                    <span className="font-mono text-[9px] text-[#71717A]">
                      1080x1280
                    </span>
                  </div>
                </>
              )}
              {layoutMode === "fill" && (
                <div className="w-full h-full bg-[#18181B] flex flex-col items-center justify-center p-2 text-center">
                  <span className="font-display text-[9px] uppercase tracking-wider text-white">
                    Center Fill
                  </span>
                  <span className="font-mono text-[9px] text-[#A1A1AA] mt-1">
                    1080x1920
                  </span>
                </div>
              )}
              {layoutMode === "fit" && (
                <div className="w-full h-full bg-black flex items-center justify-center">
                  <div className="w-full h-[81px] bg-[#27272A] flex items-center justify-center">
                    <span className="font-display text-[9px] uppercase tracking-wider text-white">
                      16:9 Fit
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Step 4: Cut & Preview Real 9:16 MP4 */}
      <section className="rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xs uppercase tracking-wider text-[#09090B] dark:text-white">
              Step 4: Cut &amp; Preview Real 9:16 MP4
            </h3>
            <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA] mt-0.5">
              Renders a vertical H.264 MP4 via FFmpeg and previews it below.
            </p>
          </div>
          <button
            type="button"
            disabled={isCutting || !vodPath}
            onClick={handleCutReel}
            className="h-9 px-4 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40"
          >
            {isCutting ? "Rendering 9:16 MP4..." : "Cut 9:16 Reel"}
          </button>
        </div>

        {cutResult && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start pt-2">
            <div className="md:col-span-5 flex justify-center bg-[#09090B] rounded-lg p-3">
              <video
                src={cutResult.clipUrl}
                controls
                playsInline
                className="w-full max-w-[260px] aspect-[9/16] rounded bg-black object-contain"
              />
            </div>

            <div className="md:col-span-7 space-y-4">
              <div className="p-4 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] space-y-2">
                <div className="font-sans text-xs font-semibold text-[#09090B] dark:text-white">
                  Export Ready
                </div>
                <div className="font-mono tabular-nums text-xs text-[#52525B] dark:text-[#A1A1AA] space-y-1">
                  <div>Resolution: {cutResult.width}x{cutResult.height}</div>
                  <div>Layout: {cutResult.layoutMode} ({cutResult.facecamPosition})</div>
                  <div>Duration: {cutResult.duration.toFixed(1)}s</div>
                  <div className="truncate">File: {cutResult.clipUrl}</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={cutResult.clipUrl}
                  download
                  className="h-9 px-4 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold inline-flex items-center justify-center transition-colors"
                >
                  Download MP4
                </a>
                <button
                  type="button"
                  onClick={() => setPublishModalOpen(true)}
                  className="h-9 px-4 rounded-lg bg-white hover:bg-[#F4F4F5] border border-[#E4E4E7] text-[#09090B] dark:bg-[#18181B] dark:hover:bg-[#27272A] dark:border-[#27272A] dark:text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Social Publish
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {publishModalOpen && cutResult && (
        <SocialPublishModal
          isOpen={publishModalOpen}
          onClose={() => setPublishModalOpen(false)}
          clip={{
            id: selectedHighlight?.id || `clip-${Date.now()}`,
            title: selectedHighlight?.title || vodTitle || "Streamly 9:16 Reel",
            duration: cutResult.duration,
            videoUrl: cutResult.clipUrl,
            videoSrc: cutResult.clipUrl,
            hypeScore: selectedHighlight?.hypeScore,
            timestampRange:
              selectedHighlight?.timestampRange ||
              `${formatSecondsToTime(trimStart)} - ${formatSecondsToTime(trimStart + trimDuration)}`,
            autoHookText: selectedHighlight?.scorecard?.autoHookText,
          }}
        />
      )}
    </div>
  );
}

export default ClipperSection;
