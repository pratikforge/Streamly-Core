"use client";

import { useState, useRef, useEffect, useMemo, ChangeEvent } from "react";
import Image from "next/image";
import {
  Play,
  Pause,
  Download,
  Smartphone,
  Upload,
  Zap,
  Clock,
  TrendingUp,
  Film,
  FileText,
  X,
  RefreshCw,
  Heart,
  MessageSquare,
  Share2,
  Music,
  Maximize2,
  Check,
} from "lucide-react";
import {
  StreamEvents,
  sampleStreamEvents,
} from "@/mock/sampleStreamEvents";
import {
  HypeHighlight,
  detectHypeMoments,
  parseRawChatLog,
  formatSecondsToTime,
} from "@/lib/highlightDetector";

interface HighlightSectionProps {
  onNotify?: (msg: string) => void;
}

export function HighlightSection({ onNotify }: HighlightSectionProps) {
  // Core state
  const [events, setEvents] = useState<StreamEvents>(sampleStreamEvents);
  const [highlights, setHighlights] = useState<HypeHighlight[]>(() =>
    detectHypeMoments(sampleStreamEvents, 4)
  );
  const [activeHighlight, setActiveHighlight] = useState<HypeHighlight | null>(
    () => highlights[0] || null
  );

  // Video playback state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [videoSrc, setVideoSrc] = useState<string>("/video/bg.mp4");
  const [currentTime, setCurrentTime] = useState<number>(0);

  // FFmpeg cutting state
  const [isProcessingClip, setIsProcessingClip] = useState<string | null>(null);
  const [cutClips, setCutClips] = useState<Record<string, string>>({}); // clipId -> clipUrl

  // Vertical Export Modal state
  const [verticalModalOpen, setVerticalModalOpen] = useState<boolean>(false);
  const [verticalModalClip, setVerticalModalClip] = useState<HypeHighlight | null>(null);
  const [verticalClipUrl, setVerticalClipUrl] = useState<string | null>(null);
  const [isCuttingVertical, setIsCuttingVertical] = useState<boolean>(false);

  // Ingestion upload state
  const [vodFileName, setVodFileName] = useState<string>("bg.mp4 (Default Sample VOD)");
  const [chatFileName, setChatFileName] = useState<string>("Pre-synchronized Event Log");
  const [customVodBlobUrl, setCustomVodBlobUrl] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const fileInputVodRef = useRef<HTMLInputElement | null>(null);
  const fileInputChatRef = useRef<HTMLInputElement | null>(null);

  // Show transient banner
  const notify = (msg: string) => {
    setNotification(msg);
    if (onNotify) onNotify(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  // Keep active highlight in sync if list changes
  useEffect(() => {
    if (highlights.length > 0 && !activeHighlight) {
      setActiveHighlight(highlights[0]);
    }
  }, [highlights, activeHighlight]);

  // Handle active highlight change
  const selectHighlight = (clip: HypeHighlight) => {
    setActiveHighlight(clip);
    const cutUrl = cutClips[clip.id];
    const sourceUrl = cutUrl || customVodBlobUrl || clip.videoUrl || "/video/bg.mp4";

    setVideoSrc(sourceUrl);

    if (videoRef.current) {
      if (cutUrl) {
        // Cut clip starts from 0
        videoRef.current.currentTime = 0;
      } else {
        // Full VOD seeks to clip start
        videoRef.current.currentTime = clip.startTime;
      }
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  // Video timeupdate boundary enforcement
  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const curr = videoRef.current.currentTime;
    setCurrentTime(curr);

    // If playing full VOD without a cut clip, loop or pause at clip endTime
    if (activeHighlight && !cutClips[activeHighlight.id]) {
      if (curr >= activeHighlight.endTime) {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  // Toggle Play/Pause
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  // Cut Clip via FFmpeg API
  const handleCutClip = async (clip: HypeHighlight, isVertical = false) => {
    const key = isVertical ? `${clip.id}_vertical` : clip.id;
    if (isVertical) {
      setIsCuttingVertical(true);
    } else {
      setIsProcessingClip(clip.id);
    }

    try {
      const response = await fetch("/api/highlights/cut", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vodPath: customVodBlobUrl ? undefined : clip.videoUrl,
          startTime: clip.startTime,
          duration: clip.duration,
          clipId: clip.id,
          vertical: isVertical,
        }),
      });

      const data = await response.json();
      const generatedUrl = data.clipUrl || "/video/bg.mp4";

      setCutClips((prev) => ({
        ...prev,
        [key]: generatedUrl,
      }));

      if (isVertical) {
        setVerticalClipUrl(generatedUrl);
        notify("9:16 Vertical crop generated successfully!");
      } else {
        notify(`Highlight MP4 processed: ${clip.timestampRange}`);
        // If this is currently active, switch video player to the cut clip
        if (activeHighlight?.id === clip.id) {
          setVideoSrc(generatedUrl);
          if (videoRef.current) {
            videoRef.current.currentTime = 0;
            videoRef.current.play().catch(() => {});
            setIsPlaying(true);
          }
        }
      }
      return generatedUrl;
    } catch (err) {
      console.error("FFmpeg cut failed:", err);
      notify("Processing failed, using baseline VOD fallback");
      return "/video/bg.mp4";
    } finally {
      if (isVertical) {
        setIsCuttingVertical(false);
      } else {
        setIsProcessingClip(null);
      }
    }
  };

  // Open Vertical Modal
  const openVerticalModal = async (clip: HypeHighlight) => {
    setVerticalModalClip(clip);
    setVerticalModalOpen(true);
    const existingVertical = cutClips[`${clip.id}_vertical`];
    if (existingVertical) {
      setVerticalClipUrl(existingVertical);
    } else {
      setVerticalClipUrl(null);
      // Trigger background vertical crop
      await handleCutClip(clip, true);
    }
  };

  // Trigger browser download
  const handleDownload = async (clip: HypeHighlight, isVertical = false) => {
    const key = isVertical ? `${clip.id}_vertical` : clip.id;
    let url = cutClips[key];
    if (!url) {
      notify("Cutting clip with FFmpeg before download...");
      url = await handleCutClip(clip, isVertical);
    }

    const a = document.createElement("a");
    a.href = url || "/video/bg.mp4";
    a.download = `${clip.id}${isVertical ? "_vertical_9x16" : ""}.mp4`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    notify(`Download started for ${clip.title}`);
  };

  // Preset: Load Demo VOD & Stream Events
  const handleLoadDemoPreset = () => {
    setEvents(sampleStreamEvents);
    const detected = detectHypeMoments(sampleStreamEvents, 4);
    setHighlights(detected);
    setActiveHighlight(detected[0] || null);
    setVodFileName("bg.mp4 (Sample 10-Min VOD)");
    setChatFileName("Pre-synchronized Event Log (4 Peaks)");
    setCustomVodBlobUrl(null);
    setVideoSrc("/video/bg.mp4");
    if (videoRef.current) {
      videoRef.current.currentTime = detected[0]?.startTime || 0;
    }
    notify("Demo VOD & Stream Events loaded with 4 detected hype peaks!");
  };

  // Ingestion: Upload Custom VOD
  const handleVodUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (customVodBlobUrl) {
      URL.revokeObjectURL(customVodBlobUrl);
    }

    const url = URL.createObjectURL(file);
    setCustomVodBlobUrl(url);
    setVodFileName(file.name);
    setVideoSrc(url);

    // Update events with new VOD source
    const updatedEvents = { ...events, vodUrl: url };
    setEvents(updatedEvents);
    const detected = detectHypeMoments(updatedEvents, 4);
    setHighlights(detected);
    setActiveHighlight(detected[0] || null);

    notify(`Uploaded custom VOD: ${file.name}`);
  };

  // Ingestion: Upload Chat Log (JSON or CSV)
  const handleChatLogUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setChatFileName(file.name);
    const reader = new FileReader();

    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      if (!text) return;

      try {
        const parsedEvents = parseRawChatLog(text, customVodBlobUrl || "/video/bg.mp4");
        setEvents(parsedEvents);
        const detected = detectHypeMoments(parsedEvents, 4);
        setHighlights(detected);
        setActiveHighlight(detected[0] || null);
        notify(`Parsed ${parsedEvents.chats.length} chat events and ${parsedEvents.donations.length} donations!`);
      } catch (err) {
        console.error("Failed to parse chat log:", err);
        notify("Could not parse file. Reverted to default format.");
      }
    };

    reader.readAsText(file);
  };

  // Re-run Detection
  const handleRegenerateHypeClips = () => {
    const detected = detectHypeMoments(events, 4);
    setHighlights(detected);
    setActiveHighlight(detected[0] || null);
    notify(`Extracted ${detected.length} peak hype moments from event telemetry!`);
  };

  // Stats computation
  const stats = useMemo(() => {
    const peaksCount = highlights.length;
    const avgDuration =
      peaksCount > 0
        ? Math.round(highlights.reduce((acc, h) => acc + h.duration, 0) / peaksCount)
        : 30;
    const highestScore =
      peaksCount > 0 ? Math.max(...highlights.map((h) => h.hypeScore)) : 0;
    return { peaksCount, avgDuration, highestScore };
  }, [highlights]);

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-xs font-semibold shadow-md flex items-center gap-2">
          <Zap className="w-4 h-4 text-brand-400" />
          <span>{notification}</span>
        </div>
      )}

      {/* Header & Stats Banner */}
      <div className="p-6 rounded-3xl bg-zinc-950/80 border border-zinc-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-display font-extrabold text-white tracking-tight flex items-center gap-2.5">
              <Film className="w-5 h-5 text-brand-400" />
              <span>AI Stream Highlights Clipper</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              Multi-signal detection pipeline analyzing chat velocity spikes, donation bursts, and goal milestones to extract short video highlights via FFmpeg.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-3 border-t md:border-t-0 md:border-l border-zinc-800 pt-3 md:pt-0 md:pl-6 shrink-0">
            <div>
              <div className="text-[11px] text-zinc-400">Peaks Detected</div>
              <div className="text-lg font-bold font-mono text-white">{stats.peaksCount}</div>
            </div>
            <div>
              <div className="text-[11px] text-zinc-400">Avg Duration</div>
              <div className="text-lg font-bold font-mono text-white">{stats.avgDuration}s</div>
            </div>
            <div>
              <div className="text-[11px] text-zinc-400">Top Score</div>
              <div className="text-lg font-bold font-mono text-brand-400">{stats.highestScore}/100</div>
            </div>
          </div>
        </div>

        {/* Ingestion & Preset Toolbar */}
        <div className="pt-3 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Upload VOD */}
            <input
              ref={fileInputVodRef}
              type="file"
              accept="video/mp4,video/*"
              onChange={handleVodUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputVodRef.current?.click()}
              className="h-9 px-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 text-xs font-semibold flex items-center gap-2 transition-colors"
              title="Upload custom VOD MP4 file for unseen testing"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Unseen VOD</span>
            </button>

            {/* Upload Chat Log */}
            <input
              ref={fileInputChatRef}
              type="file"
              accept=".json,.csv,.txt"
              onChange={handleChatLogUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputChatRef.current?.click()}
              className="h-9 px-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 text-xs font-semibold flex items-center gap-2 transition-colors"
              title="Upload JSON or CSV chat and donation logs"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Upload Chat Log</span>
            </button>

            {/* Active Sources Meta */}
            <div className="hidden lg:flex items-center gap-2 text-[11px] text-zinc-400 px-3 py-1.5 rounded-lg bg-zinc-900/50 border border-zinc-800">
              <span className="truncate max-w-[150px]" title={vodFileName}>
                VOD: {vodFileName}
              </span>
              <span>•</span>
              <span className="truncate max-w-[150px]" title={chatFileName}>
                Log: {chatFileName}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Load Demo VOD Preset */}
            <button
              type="button"
              onClick={handleLoadDemoPreset}
              className="h-9 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5 border border-zinc-600"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>⚡ Load Demo VOD & Events</span>
            </button>

            {/* Generate Hype Clips */}
            <button
              type="button"
              onClick={handleRegenerateHypeClips}
              className="h-9 px-4 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Generate Hype Clips</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Video Preview Player */}
      <div className="rounded-3xl bg-zinc-950 border border-zinc-800 overflow-hidden">
        {/* Player Topbar */}
        <div className="px-5 py-3.5 bg-zinc-900/90 border-b border-zinc-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-zinc-800 text-zinc-200 border border-zinc-700">
              {activeHighlight?.timestampRange || "00:00 - 00:30"}
            </span>
            <span className="text-xs font-bold text-white truncate max-w-md">
              {activeHighlight?.title || "Active Clip Preview"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {activeHighlight && (
              <span className="text-[11px] font-mono text-zinc-400">
                Score: {activeHighlight.hypeScore}/100
              </span>
            )}
            {activeHighlight && (
              <button
                type="button"
                onClick={() => openVerticalModal(activeHighlight)}
                className="h-8 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-[11px] font-semibold flex items-center gap-1.5 transition-colors border border-zinc-700"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>9:16 Shorts Preview</span>
              </button>
            )}
          </div>
        </div>

        {/* Video Screen */}
        <div className="relative aspect-video w-full bg-black flex items-center justify-center overflow-hidden">
          <video
            ref={videoRef}
            src={videoSrc}
            onTimeUpdate={handleTimeUpdate}
            onEnded={() => setIsPlaying(false)}
            className="w-full h-full object-contain"
            playsInline
          />

          {/* Center Play Overlay when paused */}
          {!isPlaying && (
            <button
              type="button"
              onClick={togglePlay}
              className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-zinc-900/80 hover:bg-zinc-800 text-white flex items-center justify-center border border-zinc-600 transition-transform active:scale-95"
            >
              <Play className="w-7 h-7 ml-1" />
            </button>
          )}

          {/* Rationale Overlay Badge on Video */}
          {activeHighlight && (
            <div className="absolute top-4 left-4 max-w-lg p-3 rounded-xl bg-zinc-950/90 border border-zinc-700 backdrop-blur-md space-y-1 pointer-events-none">
              <div className="text-[11px] font-bold text-zinc-200 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-brand-400" />
                <span>Hype Peak Rationale</span>
              </div>
              <p className="text-xs text-zinc-300 leading-snug">
                {activeHighlight.hypeReason}
              </p>
            </div>
          )}
        </div>

        {/* Timeline Scrubber & Clip Markers */}
        <div className="p-4 bg-zinc-900/50 border-t border-zinc-800 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono">
            <span>Current: {formatSecondsToTime(currentTime)}</span>
            <span>Stream Duration: {formatSecondsToTime(events.duration || 600)}</span>
          </div>

          {/* Visual Timeline Bar */}
          <div className="relative w-full h-3 bg-zinc-800 rounded-full overflow-hidden cursor-pointer">
            {/* Playhead progress */}
            <div
              className="h-full bg-brand-500"
              style={{
                width: `${Math.min(
                  100,
                  ((currentTime || 0) / (events.duration || 600)) * 100
                )}%`,
              }}
            />

            {/* Peak Highlights Markers */}
            {highlights.map((h) => {
              const leftPercent = (h.startTime / (events.duration || 600)) * 100;
              const widthPercent = (h.duration / (events.duration || 600)) * 100;
              const isSelected = activeHighlight?.id === h.id;

              return (
                <div
                  key={h.id}
                  onClick={() => selectHighlight(h)}
                  title={`${h.title} (${h.timestampRange})`}
                  style={{ left: `${leftPercent}%`, width: `${widthPercent}%` }}
                  className={`absolute top-0 h-full transition-opacity cursor-pointer ${
                    isSelected ? "bg-amber-400" : "bg-white/40 hover:bg-white/70"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Highlights Grid Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-display font-bold text-white">
              Detected Hype Moments ({highlights.length})
            </h3>
            <p className="text-xs text-zinc-400">
              Ranked by normalized multi-signal hype score (chat frequency, tip volume, goal milestones).
            </p>
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {highlights.map((clip, idx) => {
            const isSelected = activeHighlight?.id === clip.id;
            const isCutting = isProcessingClip === clip.id;
            const isCut = Boolean(cutClips[clip.id]);

            return (
              <div
                key={clip.id}
                className={`p-5 rounded-2xl bg-zinc-950 border transition-all flex flex-col justify-between space-y-4 ${
                  isSelected
                    ? "border-brand-500 ring-1 ring-brand-500"
                    : "border-zinc-800 hover:border-zinc-700"
                }`}
              >
                {/* Header row */}
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-zinc-400">
                        #{idx + 1}
                      </span>
                      <h4 className="text-sm font-bold text-white leading-snug">
                        {clip.title}
                      </h4>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-zinc-900 text-brand-300 border border-zinc-700 shrink-0">
                      Score: {clip.hypeScore}
                    </span>
                  </div>

                  {/* Metadata Chips */}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="flex items-center gap-1 font-mono text-zinc-300">
                      <Clock className="w-3.5 h-3.5 text-zinc-400" />
                      <span>{clip.timestampRange}</span>
                    </span>
                    <span className="text-zinc-600">•</span>
                    <span className="font-mono text-zinc-300">
                      {clip.duration}s
                    </span>
                    <span className="text-zinc-600">•</span>
                    <div className="flex items-center gap-1.5">
                      {clip.triggerSignals.map((signal) => (
                        <span
                          key={signal}
                          className="px-2 py-0.5 rounded text-[10px] font-semibold bg-zinc-900 text-zinc-300 border border-zinc-700"
                        >
                          {signal}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Hype Rationale */}
                  <p className="text-xs text-zinc-300 leading-relaxed bg-zinc-900/40 p-2.5 rounded-xl border border-zinc-800/80">
                    {clip.hypeReason}
                  </p>
                </div>

                {/* Card Action Controls */}
                <div className="pt-2 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => selectHighlight(clip)}
                      className={`h-8 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                        isSelected
                          ? "bg-brand-600 text-white"
                          : "bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700"
                      }`}
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{isSelected && isPlaying ? "Playing" : "Preview"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownload(clip, false)}
                      disabled={isCutting}
                      className="h-8 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                      title="Cut with FFmpeg and download MP4"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{isCutting ? "Cutting..." : isCut ? "Download" : "Cut & Save"}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => openVerticalModal(clip)}
                    className="h-8 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-600 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>📱 9:16 Shorts</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Vertical 9:16 Shorts/Reels Modal */}
      {verticalModalOpen && verticalModalClip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-[calc(100vw-24px)] sm:w-[420px] max-w-[440px] rounded-3xl bg-zinc-950 border border-zinc-800 p-5 space-y-4 shadow-2xl relative">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">
                  9:16 Vertical Shorts / Reels Export
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setVerticalModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mobile Device Mockup Frame */}
            <div className="relative mx-auto aspect-[9/16] w-64 max-w-full rounded-3xl overflow-hidden border border-zinc-700 bg-black shadow-lg">
              {/* Video Element (Crop 9:16) */}
              <video
                src={verticalClipUrl || videoSrc}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />

              {/* YouTube Shorts / Instagram Reels UI Overlay */}
              <div className="absolute inset-0 p-3 flex flex-col justify-between pointer-events-none text-white">
                {/* Top Notch / Header */}
                <div className="flex items-center justify-between text-[10px] font-bold text-white/90 drop-shadow">
                  <span>Streamly Shorts</span>
                  <span className="font-mono">{verticalModalClip.timestampRange}</span>
                </div>

                {/* Right Action Icons Column */}
                <div className="self-end space-y-3 drop-shadow flex flex-col items-center">
                  <div className="flex flex-col items-center gap-0.5">
                    <div className="w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center border border-white/20">
                      <Heart className="w-4 h-4 text-white fill-white/80" />
                    </div>
                    <span className="text-[9px] font-mono font-bold">14.2K</span>
                  </div>

                  <div className="flex flex-col items-center gap-0.5">
                    <div className="w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center border border-white/20">
                      <MessageSquare className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-[9px] font-mono font-bold">342</span>
                  </div>

                  <div className="flex flex-col items-center gap-0.5">
                    <div className="w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center border border-white/20">
                      <Share2 className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-[9px] font-mono font-bold">Share</span>
                  </div>

                  <div className="w-7 h-7 rounded-full bg-zinc-800 border border-white/30 flex items-center justify-center animate-spin">
                    <Music className="w-3.5 h-3.5 text-white" />
                  </div>
                </div>

                {/* Bottom Creator & Title Bar */}
                <div className="space-y-1.5 drop-shadow">
                  <div className="flex items-center gap-2">
                    <div className="relative w-6 h-6 rounded-full overflow-hidden border border-white/60">
                      <Image
                        src="/images/creators/casetoo.jpg"
                        alt="Creator"
                        fill
                        className="object-cover"
                      />
                    </div>
                    <span className="text-xs font-bold text-white drop-shadow">
                      @casetoo
                    </span>
                  </div>

                  <p className="text-[11px] font-semibold text-white/95 line-clamp-2 leading-tight">
                    {verticalModalClip.title} 🔥
                  </p>

                  <div className="flex items-center gap-1 text-[10px] text-white/80 font-mono">
                    <Music className="w-3 h-3" />
                    <span className="truncate">Original Audio • casetoo live</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Aspect Ratio: 9:16 (1080x1920)</span>
                <span className="font-mono">
                  {isCuttingVertical ? "FFmpeg Processing..." : "Ready"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownload(verticalModalClip, true)}
                  disabled={isCuttingVertical}
                  className="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  <span>Download 9:16 MP4</span>
                </button>

                <button
                  type="button"
                  onClick={() => setVerticalModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 text-xs font-semibold transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
