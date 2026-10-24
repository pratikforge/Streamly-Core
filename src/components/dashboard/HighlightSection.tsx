"use client";

import { useState, useRef, useEffect, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import {
  HypeHighlight,
  detectHypeMoments,
  parseRawChatLog,
  formatSecondsToTime,
} from "@/lib/highlightDetector";
import { StreamEvents } from "@/mock/sampleStreamEvents";
import { SocialPublishModal } from "./SocialPublishModal";

interface HighlightSectionProps {
  onNotify?: (msg: string) => void;
}

type IngestionMode = "LIVE" | "CONNECTOR" | "UNSEEN";

function normalizeHighlight(raw: any, fallbackIdx: number): HypeHighlight {
  const startTime = typeof raw.startTime === "number" ? raw.startTime : 0;
  const endTime = typeof raw.endTime === "number" ? raw.endTime : startTime + 30;
  const duration = typeof raw.duration === "number" ? raw.duration : endTime - startTime;
  const timestampRange =
    raw.timestampRange ||
    raw.formattedTime ||
    `${formatSecondsToTime(startTime)} - ${formatSecondsToTime(endTime)}`;
  const hypeReason =
    raw.hypeReason ||
    raw.reason ||
    raw.topReason ||
    "Engagement surge identified during stream highlight window";
  const hypeScore = typeof raw.hypeScore === "number" ? raw.hypeScore : 75;
  const videoUrl = raw.videoUrl || "";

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
        : ["Chat Spike"],
    hypeScore,
    videoUrl,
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
  const router = useRouter();

  // Mode selection
  const [activeMode, setActiveMode] = useState<IngestionMode>("LIVE");

  // Core highlight state - Zero pre-seeded fake clips
  const [events, setEvents] = useState<StreamEvents | null>(null);
  const [highlights, setHighlights] = useState<HypeHighlight[]>([]);
  const [activeHighlight, setActiveHighlight] = useState<HypeHighlight | null>(null);

  // Video playback state - Zero pre-loaded /video/bg.mp4
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [videoSrc, setVideoSrc] = useState<string>("");
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [hasMediaError, setHasMediaError] = useState<boolean>(false);

  // FFmpeg cutting state
  const [isProcessingClip, setIsProcessingClip] = useState<string | null>(null);
  const [cutClips, setCutClips] = useState<Record<string, string>>({}); // clipId -> clipUrl

  // Vertical Export Modal state
  const [verticalModalOpen, setVerticalModalOpen] = useState<boolean>(false);
  const [verticalModalClip, setVerticalModalClip] = useState<HypeHighlight | null>(null);
  const [isCuttingVertical, setIsCuttingVertical] = useState<boolean>(false);

  // Social Publishing Modal state
  const [publishModalOpen, setPublishModalOpen] = useState<boolean>(false);
  const [publishModalClip, setPublishModalClip] = useState<HypeHighlight | null>(null);

  // Mode A: Live Real-Time Stream Ingestion State - Zero fake initial counters
  const [liveBuffer, setLiveBuffer] = useState({
    isActive: false,
    messagesCount: 0,
    tipsCount: 0,
    tipsSum: 0,
    elapsedSeconds: 0,
  });

  // Mode B: Stream URL / VOD Connector State
  const [connectorUrl, setConnectorUrl] = useState<string>("");
  const [connectedSourceLabel, setConnectedSourceLabel] = useState<string>("");
  const [isConnectedStream, setIsConnectedStream] = useState<boolean>(false);
  const [isConnectingStream, setIsConnectingStream] = useState<boolean>(false);

  // Mode C: Custom VOD & Chat Log Ingestion State
  const [vodPathInput, setVodPathInput] = useState<string>("");
  const [customChatInput, setCustomChatInput] = useState<string>("");
  const [isIngestingCustom, setIsIngestingCustom] = useState<boolean>(false);

  // Metadata labels
  const [vodFileName, setVodFileName] = useState<string>("");
  const [chatFileName, setChatFileName] = useState<string>("");
  const [customVodBlobUrl, setCustomVodBlobUrl] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const fileInputVodRef = useRef<HTMLInputElement | null>(null);
  const fileInputChatRef = useRef<HTMLInputElement | null>(null);

  const notify = (msg: string) => {
    setNotification(msg);
    if (onNotify) onNotify(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  useEffect(() => {
    if (highlights.length > 0 && !activeHighlight) {
      setActiveHighlight(highlights[0]);
    }
  }, [highlights, activeHighlight]);

  const handleVideoError = () => {
    setHasMediaError(true);
    notify("Video playback encountered an error or media file is missing.");
  };

  const selectHighlight = (clip: HypeHighlight) => {
    setActiveHighlight(clip);
    const cutUrl = cutClips[clip.id];
    const sourceUrl = cutUrl || customVodBlobUrl || clip.videoUrl || "";

    setVideoSrc(sourceUrl);
    setHasMediaError(false);

    if (videoRef.current && sourceUrl) {
      if (cutUrl) {
        videoRef.current.currentTime = 0;
      } else {
        videoRef.current.currentTime = clip.startTime;
      }
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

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
      if (
        activeHighlight &&
        !cutClips[activeHighlight.id] &&
        videoRef.current.currentTime >= activeHighlight.endTime
      ) {
        videoRef.current.currentTime = activeHighlight.startTime;
      }
    }
  };

  const handleCutClip = async (clip: HypeHighlight, isVertical = false): Promise<string> => {
    const key = isVertical ? `${clip.id}_vertical` : clip.id;
    if (cutClips[key]) return cutClips[key];

    setIsProcessingClip(clip.id);
    if (isVertical) setIsCuttingVertical(true);

    try {
      const res = await fetch("/api/highlights/cut", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clipId: clip.id,
          vodPath: vodPathInput || (customVodBlobUrl ? undefined : undefined),
          startTime: clip.startTime,
          duration: clip.duration,
          vertical: isVertical,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        notify(`Cut failed: ${data.detail || data.error || "Execution error"}`);
        return "";
      }

      const generatedUrl = data.clipUrl || "";
      if (generatedUrl) {
        setCutClips((prev) => ({ ...prev, [key]: generatedUrl }));
        notify(`Cut completed for ${clip.title}!`);
      }
      return generatedUrl;
    } catch (err: any) {
      notify(`Cut error: ${err?.message || "Failed to contact video slicing service"}`);
      return "";
    } finally {
      setIsProcessingClip(null);
      if (isVertical) setIsCuttingVertical(false);
    }
  };

  const handleOpenClipStudio = (clip: HypeHighlight) => {
    const params = new URLSearchParams({
      id: clip.id,
      title: clip.title,
      start: String(clip.startTime),
      end: String(clip.endTime),
      duration: String(clip.duration),
      range: clip.timestampRange,
      score: String(clip.hypeScore),
      signals: clip.triggerSignals.join(","),
      reason: clip.hypeReason,
    });

    if (cutClips[clip.id] || customVodBlobUrl || clip.videoUrl) {
      params.set("videoSrc", cutClips[clip.id] || customVodBlobUrl || clip.videoUrl || "");
    }

    router.push(`/clip?${params.toString()}`);
  };

  const openVerticalModal = (clip: HypeHighlight) => {
    setVerticalModalClip(clip);
    setVerticalModalOpen(true);
  };

  const openPublishModal = (clip: HypeHighlight) => {
    setPublishModalClip(clip);
    setPublishModalOpen(true);
  };

  const handleDownload = async (clip: HypeHighlight, isVertical = false) => {
    const key = isVertical ? `${clip.id}_vertical` : clip.id;
    let url = cutClips[key];
    if (!url) {
      notify("Processing clip with FFmpeg before download...");
      url = await handleCutClip(clip, isVertical);
    }

    if (!url) {
      notify("Cannot download clip: Video rendering failed or input video missing.");
      return;
    }

    const a = document.createElement("a");
    a.href = url;
    a.download = `${clip.id}${isVertical ? "_vertical_9x16" : ""}.mp4`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    notify(`Download started for ${clip.title}`);
  };

  const handleConnectStream = async () => {
    if (!connectorUrl.trim()) {
      notify("Please enter a valid YouTube or Twitch live stream URL.");
      return;
    }

    setIsConnectingStream(true);
    try {
      const res = await fetch("/api/stream/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: connectorUrl }),
      });

      const data = await res.json();

      if (!res.ok) {
        notify(`Connection error: ${data.error || "Failed to validate stream URL"}`);
        setIsConnectedStream(false);
        return;
      }

      setIsConnectedStream(true);
      setConnectedSourceLabel(`${data.platform.toUpperCase()} Live (${data.identifier})`);
      setLiveBuffer({
        isActive: true,
        messagesCount: 0,
        tipsCount: 0,
        tipsSum: 0,
        elapsedSeconds: 0,
      });
      notify(`Connected to stream: ${data.normalizedUrl}`);
    } catch (err: any) {
      notify(`Connection failed: ${err?.message || "Network error"}`);
      setIsConnectedStream(false);
    } finally {
      setIsConnectingStream(false);
    }
  };

  const handleCustomVodUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setCustomVodBlobUrl(url);
    setVideoSrc(url);
    setVodFileName(file.name);
    setHasMediaError(false);
    notify(`Loaded local VOD: ${file.name}`);
  };

  const handleCustomChatUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setCustomChatInput(text);
        setChatFileName(file.name);
        notify(`Loaded chat log: ${file.name}`);
      }
    };
    reader.readAsText(file);
  };

  const handleAnalyzeCustomLog = () => {
    if (!customChatInput.trim()) {
      notify("Please paste or upload a chat log to analyze highlights.");
      return;
    }

    setIsIngestingCustom(true);
    try {
      const parsedEvents = parseRawChatLog(customChatInput);
      setEvents(parsedEvents);
      const detected = detectHypeMoments(parsedEvents, 4);
      setHighlights(detected);
      if (detected.length > 0) {
        setActiveHighlight(detected[0]);
        notify(`Identified ${detected.length} engagement peaks from chat log!`);
      } else {
        notify("No engagement spikes detected above threshold in this chat log.");
      }
    } catch (err: any) {
      notify(`Analysis failed: ${err?.message || "Invalid chat format"}`);
    } finally {
      setIsIngestingCustom(false);
    }
  };

  return (
    <div className="space-y-6 text-zinc-900 dark:text-zinc-100">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold shadow-md flex items-center gap-2 animate-fade-in">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400 dark:text-emerald-600" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>{notification}</span>
        </div>
      )}

      {/* Top Banner & Ingestion Selector */}
      <div className="p-6 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div>
            <h2 className="text-xl font-display font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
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
              <span>Streamly AI Highlights &amp; Video Clipper</span>
            </h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
              Multi-modal highlight detection engine: identifies viral moments, reframes to 9:16 vertical shorts, and publishes directly.
            </p>
          </div>
        </div>

        {/* 3 Ingestion Mode Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { id: "LIVE", label: "Real-Time Stream Ingestion", desc: "Live memory buffer & velocity spikes" },
            { id: "CONNECTOR", label: "Stream URL / VOD Connector", desc: "YouTube, Twitch, or OBS feed" },
            { id: "UNSEEN", label: "Custom VOD & Chat Log", desc: "Upload MP4 and parse event log" },
          ].map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setActiveMode(mode.id as IngestionMode)}
              className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                activeMode === mode.id
                  ? "bg-indigo-50/70 dark:bg-zinc-800 border-indigo-300 dark:border-zinc-600 shadow-xs"
                  : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
              }`}
            >
              <div className={`text-xs font-bold ${activeMode === mode.id ? "text-indigo-900 dark:text-zinc-100" : "text-zinc-900 dark:text-zinc-200"}`}>
                {mode.label}
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug">
                {mode.desc}
              </div>
            </button>
          ))}
        </div>

        {/* Mode A Controls */}
        {activeMode === "LIVE" && (
          <div className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-4">
              <div>
                <span className="text-zinc-500 dark:text-zinc-400">Buffer Messages:</span>{" "}
                <strong className="text-zinc-900 dark:text-zinc-100 font-mono">{liveBuffer.messagesCount}</strong>
              </div>
              <div>
                <span className="text-zinc-500 dark:text-zinc-400">Tips Received:</span>{" "}
                <strong className="text-emerald-600 dark:text-emerald-400 font-mono">₹{liveBuffer.tipsSum}</strong>
              </div>
              <div>
                <span className="text-zinc-500 dark:text-zinc-400">Status:</span>{" "}
                <strong className="font-mono text-zinc-700 dark:text-zinc-300">
                  {liveBuffer.isActive ? "Monitoring Stream" : "Standby (Connect Stream Below)"}
                </strong>
              </div>
            </div>
          </div>
        )}

        {/* Mode B Controls */}
        {activeMode === "CONNECTOR" && (
          <div className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={connectorUrl}
              onChange={(e) => setConnectorUrl(e.target.value)}
              className="flex-1 h-9 px-3 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-100 shadow-xs focus:outline-hidden focus:border-indigo-600"
              placeholder="https://youtube.com/live/... or https://twitch.tv/..."
            />
            <button
              type="button"
              onClick={handleConnectStream}
              disabled={isConnectingStream}
              className="h-9 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 font-semibold text-xs shadow-xs transition-colors shrink-0 disabled:opacity-50 cursor-pointer"
            >
              {isConnectingStream ? "Verifying..." : "Connect Stream"}
            </button>
          </div>
        )}

        {/* Mode C Controls */}
        {activeMode === "UNSEEN" && (
          <div className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-zinc-700 dark:text-zinc-300 font-semibold mb-1">
                  Local VOD Video File
                </label>
                <div className="flex gap-2">
                  <input
                    ref={fileInputVodRef}
                    type="file"
                    accept="video/mp4,video/webm"
                    onChange={handleCustomVodUpload}
                    className="hidden"
                  />
                  <input
                    type="text"
                    readOnly
                    value={vodFileName || "No video file selected"}
                    className="flex-1 h-9 px-3 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-xs truncate"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputVodRef.current?.click()}
                    className="h-9 px-3 rounded-lg bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 text-zinc-800 dark:text-zinc-200 font-medium text-xs shrink-0 cursor-pointer"
                  >
                    Browse
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-zinc-700 dark:text-zinc-300 font-semibold mb-1">
                  Chat Log File (.txt / .json)
                </label>
                <div className="flex gap-2">
                  <input
                    ref={fileInputChatRef}
                    type="file"
                    accept=".txt,.json,.csv"
                    onChange={handleCustomChatUpload}
                    className="hidden"
                  />
                  <input
                    type="text"
                    readOnly
                    value={chatFileName || "No chat log selected"}
                    className="flex-1 h-9 px-3 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-xs truncate"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputChatRef.current?.click()}
                    className="h-9 px-3 rounded-lg bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 text-zinc-800 dark:text-zinc-200 font-medium text-xs shrink-0 cursor-pointer"
                  >
                    Browse
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-zinc-700 dark:text-zinc-300 font-semibold mb-1">
                Paste Raw Chat Log
              </label>
              <textarea
                value={customChatInput}
                onChange={(e) => setCustomChatInput(e.target.value)}
                rows={3}
                placeholder="[00:01:15] User1: clutch!&#10;[00:01:20] User2: OMG what a shot!"
                className="w-full p-2.5 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-indigo-600 resize-none shadow-xs"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleAnalyzeCustomLog}
                disabled={isIngestingCustom || !customChatInput.trim()}
                className="h-9 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 font-semibold text-xs shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isIngestingCustom ? "Analyzing..." : "Extract Highlights from Log"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Video Preview Player */}
      <div className="rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xs">
        {/* Player Topbar */}
        <div className="px-5 py-3 bg-zinc-50 dark:bg-zinc-800/60 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700">
              {activeHighlight?.timestampRange || "00:00 - 00:30"}
            </span>
            <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate max-w-sm sm:max-w-md">
              {activeHighlight?.title || (videoSrc ? "Clip Preview" : "No Video Loaded")}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {activeHighlight && (
              <span className="text-xs font-mono font-bold text-indigo-700 dark:text-zinc-300 bg-indigo-50 dark:bg-zinc-800 px-2.5 py-1 rounded-md border border-indigo-200 dark:border-zinc-700 hidden sm:inline">
                Hype: {activeHighlight.hypeScore}/100
              </span>
            )}
            {activeHighlight && (
              <>
                <button
                  type="button"
                  onClick={() => handleOpenClipStudio(activeHighlight)}
                  className="h-8 px-3 rounded-lg bg-indigo-50 dark:bg-zinc-800 hover:bg-indigo-100 dark:hover:bg-zinc-700 text-indigo-700 dark:text-zinc-200 border border-indigo-200 dark:border-zinc-700 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                  title="Open full interactive editing studio"
                >
                  <span>Open in Clip Studio</span>
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => openVerticalModal(activeHighlight)}
                  className="h-8 px-3 rounded-lg bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
                    <path d="M12 18h.01" />
                  </svg>
                  <span>9:16 Shorts</span>
                </button>
                <button
                  type="button"
                  onClick={() => openPublishModal(activeHighlight)}
                  className="h-8 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                  </svg>
                  <span>Publish</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Video Screen */}
        <div className="relative aspect-video w-full bg-zinc-950 flex items-center justify-center overflow-hidden">
          {videoSrc && !hasMediaError ? (
            <video
              ref={videoRef}
              src={videoSrc}
              onError={handleVideoError}
              onTimeUpdate={handleTimeUpdate}
              onEnded={() => setIsPlaying(false)}
              className="w-full h-full object-contain"
              playsInline
              muted={isMuted}
            />
          ) : (
            /* Authentic Empty State when no video is mounted */
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3 bg-zinc-950 text-white">
              <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="18" height="18" x="3" y="3" rx="2" />
                  <path d="M7 3v18" />
                  <path d="M3 7.5h4" />
                  <path d="M3 12h18" />
                  <path d="M3 16.5h4" />
                  <path d="M17 3v18" />
                  <path d="M17 7.5h4" />
                  <path d="M17 16.5h4" />
                </svg>
              </div>
              <div className="space-y-1">
                <div className="text-sm font-semibold text-white">No Video Source Loaded</div>
                <div className="text-xs text-zinc-400 max-w-sm">
                  Upload an MP4 stream recording or select an extracted highlight clip to preview playback.
                </div>
              </div>
            </div>
          )}

          {/* Center Play Button Overlay */}
          {videoSrc && !isPlaying && (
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

          {/* Sound Mute Toggle */}
          {videoSrc && (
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

        {/* Video Control Scrub Bar */}
        {videoSrc && (
          <div className="px-5 py-3 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={togglePlay}
                className="h-8 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 font-semibold flex items-center gap-1.5 shadow-xs cursor-pointer"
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

              <span className="font-mono text-zinc-600 dark:text-zinc-400 text-xs">
                {formatSecondsToTime(currentTime)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-zinc-500 dark:text-zinc-400 text-xs">Active Segment:</span>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100 text-xs truncate max-w-xs">
                {activeHighlight?.title || "Stream Timeline"}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Highlights Grid Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-display font-bold text-zinc-900 dark:text-zinc-100">
              Detected Hype Moments ({highlights.length})
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Ranked by chat velocity spikes, donation volume surges, and clutch event milestones.
            </p>
          </div>
        </div>

        {/* Authentic High-Contrast Empty State When Highlights.length === 0 */}
        {highlights.length === 0 ? (
          <div className="p-10 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-center flex flex-col items-center justify-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 dark:text-zinc-400">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
              </svg>
            </div>
            <div className="space-y-1">
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">No Highlights Detected Yet</div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm">
                Connect an active stream or upload a recorded VOD with event logs to extract peak engagement moments.
              </p>
            </div>
          </div>
        ) : (
          /* Cards Grid: Rendered Only When Real Highlights Exist */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {highlights.map((clip, idx) => {
              const isSelected = activeHighlight?.id === clip.id;
              const isCutting = isProcessingClip === clip.id;
              const isCut = Boolean(cutClips[clip.id]);

              return (
                <div
                  key={clip.id}
                  className={`p-5 rounded-xl bg-white dark:bg-zinc-900 border transition-colors flex flex-col justify-between space-y-4 shadow-xs ${
                    isSelected ? "border-indigo-400 dark:border-zinc-600 ring-2 ring-indigo-50 dark:ring-zinc-800" : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
                  }`}
                >
                  <div className="space-y-3">
                    {/* Card Header: Title + Score */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                          #{idx + 1}
                        </span>
                        <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 leading-snug">
                          {clip.title}
                        </h4>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-md text-xs font-mono font-bold bg-indigo-50 dark:bg-zinc-800 text-indigo-700 dark:text-zinc-300 border border-indigo-200 dark:border-zinc-700 shrink-0">
                        Score: {clip.hypeScore}/100
                      </span>
                    </div>

                    {/* Metadata Chips */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="flex items-center gap-1 font-mono text-zinc-600 dark:text-zinc-400">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400" aria-hidden="true">
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                        <span>{clip.timestampRange}</span>
                      </span>
                      <span className="text-zinc-300 dark:text-zinc-700">•</span>
                      <span className="font-mono text-zinc-600 dark:text-zinc-400">
                        {clip.duration}s
                      </span>
                      <span className="text-zinc-300 dark:text-zinc-700">•</span>
                      <div className="flex items-center gap-1.5">
                        {clip.triggerSignals.map((signal) => (
                          <span
                            key={signal}
                            className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700"
                          >
                            {signal}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Plain-English Rationale */}
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed bg-zinc-50 dark:bg-zinc-800/60 p-3 rounded-lg border border-zinc-200 dark:border-zinc-800">
                      {clip.hypeReason}
                    </p>
                  </div>

                  {/* Card Action Controls */}
                  <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => selectHighlight(clip)}
                        className={`h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-indigo-600 text-white shadow-xs"
                            : "bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800"
                        }`}
                      >
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                          <polygon points="5 3 19 12 5 21 5 3" />
                        </svg>
                        <span>{isSelected && isPlaying ? "Playing" : "Preview"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownload(clip, false)}
                        disabled={isCutting}
                        className="h-8 px-3 rounded-lg bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
                        title="Cut with FFmpeg and download MP4"
                      >
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-500" aria-hidden="true">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                          <polyline points="7 10 12 15 17 10" />
                          <line x1="12" x2="12" y1="15" y2="3" />
                        </svg>
                        <span>{isCutting ? "Cutting..." : isCut ? "Download" : "Cut Clip"}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenClipStudio(clip)}
                        className="h-8 px-3 rounded-lg bg-indigo-50 dark:bg-zinc-800 hover:bg-indigo-100 dark:hover:bg-zinc-700 text-indigo-700 dark:text-zinc-200 border border-indigo-200 dark:border-zinc-700 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                        title="Open in full Clip Studio workstation"
                      >
                        <span>Studio</span>
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                          <polyline points="15 3 21 3 21 9" />
                          <line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                      </button>

                      <button
                        type="button"
                        onClick={() => openVerticalModal(clip)}
                        className="h-8 px-3 rounded-lg bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                      >
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
                          <path d="M12 18h.01" />
                        </svg>
                        <span>9:16 Shorts</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openPublishModal(clip)}
                        className="h-8 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                      >
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <circle cx="18" cy="5" r="3" />
                          <circle cx="6" cy="12" r="3" />
                          <circle cx="18" cy="19" r="3" />
                          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                        </svg>
                        <span>Publish</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Vertical 9:16 Shorts/Reels Modal */}
      {verticalModalOpen && verticalModalClip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="w-[calc(100vw-24px)] sm:w-[420px] max-w-[440px] rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 space-y-4 shadow-xl relative">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-700 dark:text-zinc-300" aria-hidden="true">
                  <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
                  <path d="M12 18h.01" />
                </svg>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  9:16 Vertical Shorts / Reels Export
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setVerticalModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>

            {/* Mobile Device Mockup Frame */}
            <div className="relative mx-auto aspect-[9/16] w-60 max-w-full rounded-2xl overflow-hidden border border-zinc-300 dark:border-zinc-700 bg-zinc-950 shadow-md">
              {videoSrc ? (
                <video
                  src={videoSrc}
                  onError={handleVideoError}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-zinc-400">
                  No Video Source
                </div>
              )}

              {/* Clean Mobile Overlay */}
              <div className="absolute inset-0 p-3 flex flex-col justify-between pointer-events-none text-white">
                <div className="flex items-center justify-between text-[10px] font-bold text-white/90 drop-shadow">
                  <span>Streamly 9:16 Preview</span>
                  <span className="font-mono">{verticalModalClip.timestampRange}</span>
                </div>

                <div className="space-y-1 drop-shadow bg-black/30 p-2 rounded-lg backdrop-blur-xs">
                  <div className="text-xs font-bold text-white">
                    {verticalModalClip.title}
                  </div>
                  <div className="text-[10px] text-zinc-200 font-mono">
                    Hype Score: {verticalModalClip.hypeScore}/100
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                <span>Aspect Ratio: 9:16 (1080x1920)</span>
                <span className="font-mono">
                  {isCuttingVertical ? "FFmpeg Processing..." : "Ready"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setVerticalModalOpen(false);
                    handleOpenClipStudio(verticalModalClip);
                  }}
                  className="h-9 px-3 rounded-lg bg-indigo-50 dark:bg-zinc-800 hover:bg-indigo-100 dark:hover:bg-zinc-700 text-indigo-700 dark:text-zinc-200 border border-indigo-200 dark:border-zinc-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                >
                  <span>Open in Studio</span>
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setVerticalModalOpen(false);
                    openPublishModal(verticalModalClip);
                  }}
                  className="h-9 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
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

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleDownload(verticalModalClip, true)}
                  disabled={isCuttingVertical || !videoSrc}
                  className="flex-1 h-9 rounded-lg bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-500" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" x2="12" y1="15" y2="3" />
                  </svg>
                  <span>Download 9:16 MP4</span>
                </button>

                <button
                  type="button"
                  onClick={() => setVerticalModalOpen(false)}
                  className="px-4 h-9 rounded-lg bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Social Publish Modal */}
      {publishModalOpen && publishModalClip && (
        <SocialPublishModal
          isOpen={publishModalOpen}
          onClose={() => setPublishModalOpen(false)}
          clip={{
            id: publishModalClip.id,
            title: publishModalClip.title,
            duration: publishModalClip.duration,
            videoSrc: cutClips[publishModalClip.id] || customVodBlobUrl || publishModalClip.videoUrl || "",
            hypeScore: publishModalClip.hypeScore,
            timestampRange: publishModalClip.timestampRange,
            autoHookText: publishModalClip.title,
          }}
        />
      )}
    </div>
  );
}

export default HighlightSection;
