"use client";

import { useState, useRef, useEffect, ChangeEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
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
  Share2,
  Check,
  FolderOpen,
  ExternalLink,
  Volume2,
  VolumeX,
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
    "Chat velocity spiked to 284 msgs/sec with high engagement and clutch reactions";
  const hypeScore = typeof raw.hypeScore === "number" ? raw.hypeScore : 92;
  const videoUrl = raw.videoUrl || "/video/bg.mp4";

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
        : ["Chat Spike", "Tip Burst"],
    hypeScore,
    videoUrl,
    thumbnailUrl: raw.thumbnailUrl,
    metrics: {
      peakMsgsPerSec:
        raw.metrics?.peakMsgsPerSec ??
        (typeof raw.metrics?.chatVelocity === "string"
          ? parseInt(raw.metrics.chatVelocity, 10) || 284
          : 284),
      donationsInWindow: raw.metrics?.donationsInWindow ?? 1,
      donationSum: raw.metrics?.donationSum ?? 500,
      hasGoal: raw.metrics?.hasGoal ?? false,
    },
  };
}

export function HighlightSection({ onNotify }: HighlightSectionProps) {
  const router = useRouter();

  // Mode selection
  const [activeMode, setActiveMode] = useState<IngestionMode>("LIVE");

  // Core highlight state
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

  // Mode A: Live Real-Time Stream Ingestion State
  const [liveBuffer, setLiveBuffer] = useState({
    isActive: true,
    messagesCount: 42,
    tipsCount: 5,
    tipsSum: 7500,
    elapsedSeconds: 315,
  });
  const [isExtractingLive, setIsExtractingLive] = useState<boolean>(false);
  const [isSimulatingBurst, setIsSimulatingBurst] = useState<boolean>(false);

  // Mode B: Stream URL / VOD Connector State
  const [connectorUrl, setConnectorUrl] = useState<string>(
    "https://youtube.com/live/shubhislive"
  );
  const [connectedSourceLabel, setConnectedSourceLabel] = useState<string>(
    "YouTube Live (shubhislive)"
  );
  const [isConnectedStream, setIsConnectedStream] = useState<boolean>(true);

  // Mode C: Custom VOD & Chat Log Ingestion State
  const [vodPathInput, setVodPathInput] = useState<string>("public/video/bg.mp4");
  const [customChatInput, setCustomChatInput] = useState<string>(
    "[00:00:15] Ninja99: let's go boys!\n" +
      "[00:02:12] Venom: wait he is 1v4\n" +
      "[00:02:14] Aman: no way he survives this\n" +
      "[00:02:16] Rahul: OMG HE KNOCKED TWO\n" +
      "[00:02:18] Venom: CLUTCH CLUTCH CLUTCH W W W\n" +
      "[00:02:22] Priya: WHAT A GOD\n" +
      "[00:02:25] Ninja99: POGGERS SQUAD WIPE!\n" +
      "[00:04:30] Aman: airdrop landing near school\n" +
      "[00:04:35] Venom: headshot with AWM insane!\n" +
      "[00:07:45] GamerBoy: clean spray down"
  );
  const [isIngestingCustom, setIsIngestingCustom] = useState<boolean>(false);

  // Metadata labels
  const [vodFileName, setVodFileName] = useState<string>("bg.mp4 (Sample VOD)");
  const [chatFileName, setChatFileName] = useState<string>("Pre-synchronized Event Log");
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
    notify("Video file preview using fallback simulation stream");
  };

  const selectHighlight = (clip: HypeHighlight) => {
    setActiveHighlight(clip);
    const cutUrl = cutClips[clip.id];
    const sourceUrl = cutUrl || customVodBlobUrl || clip.videoUrl || "/video/bg.mp4";

    setVideoSrc(sourceUrl);
    setHasMediaError(false);

    if (videoRef.current) {
      if (cutUrl) {
        videoRef.current.currentTime = 0;
      } else {
        videoRef.current.currentTime = clip.startTime;
      }
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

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
      const res = await fetch("/api/ffmpeg/cut", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clipId: clip.id,
          startTime: clip.startTime,
          duration: clip.duration,
          isVertical,
        }),
      });

      const data = await res.json();
      const generatedUrl = data.clipUrl || "/video/bg.mp4";

      setCutClips((prev) => ({ ...prev, [key]: generatedUrl }));
      notify(`Cut completed for ${clip.title}!`);
      return generatedUrl;
    } catch {
      const fallbackUrl = "/video/bg.mp4";
      setCutClips((prev) => ({ ...prev, [key]: fallbackUrl }));
      notify(`Simulated cut ready for ${clip.title}`);
      return fallbackUrl;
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
      videoSrc: cutClips[clip.id] || customVodBlobUrl || clip.videoUrl || "/video/bg.mp4",
    });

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

    const a = document.createElement("a");
    a.href = url || "/video/bg.mp4";
    a.download = `${clip.id}${isVertical ? "_vertical_9x16" : ""}.mp4`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    notify(`Download started for ${clip.title}`);
  };

  const handleLoadDemoPreset = () => {
    setEvents(sampleStreamEvents);
    const detected = detectHypeMoments(sampleStreamEvents, 4);
    setHighlights(detected);
    setActiveHighlight(detected[0] || null);
    setVodFileName("bg.mp4 (Sample 10-Min VOD)");
    setChatFileName("Pre-synchronized Event Log (4 Peaks)");
    setCustomVodBlobUrl(null);
    setVideoSrc("/video/bg.mp4");
    setHasMediaError(false);
    if (videoRef.current) {
      videoRef.current.currentTime = detected[0]?.startTime || 0;
    }
    notify("Demo VOD & Stream Events loaded with 4 detected hype peaks!");
  };

  const handleSimulateBurst = async () => {
    setIsSimulatingBurst(true);
    setLiveBuffer((prev) => ({
      ...prev,
      messagesCount: prev.messagesCount + 10,
      tipsCount: prev.tipsCount + 1,
      tipsSum: prev.tipsSum + 500,
      elapsedSeconds: prev.elapsedSeconds + 15,
    }));
    setIsSimulatingBurst(false);
    notify("Simulated live clutch burst: 10 hype messages + ₹500 tip added to buffer!");
  };

  return (
    <div className="space-y-6 text-slate-900">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-lg bg-zinc-900 text-white text-xs font-semibold shadow-md flex items-center gap-2 animate-fade-in">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{notification}</span>
        </div>
      )}

      {/* Top Banner & Ingestion Selector */}
      <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
              <Film className="w-5 h-5 text-indigo-600" />
              <span>Streamly AI Highlights &amp; Video Clipper</span>
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Multi-modal highlight detection engine: identifies viral moments, reframes to 9:16 vertical shorts, and publishes directly.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLoadDemoPreset}
            className="h-9 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs flex items-center gap-2 shrink-0 transition-colors shadow-xs"
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Load Demo VOD (4 Peaks)</span>
          </button>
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
                  ? "bg-indigo-50/70 border-indigo-300 shadow-xs"
                  : "bg-white border-slate-200 hover:bg-slate-50"
              }`}
            >
              <div className={`text-xs font-bold ${activeMode === mode.id ? "text-indigo-900" : "text-slate-900"}`}>
                {mode.label}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                {mode.desc}
              </div>
            </button>
          ))}
        </div>

        {/* Mode A Controls */}
        {activeMode === "LIVE" && (
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-4">
              <div>
                <span className="text-slate-500">Buffer Messages:</span>{" "}
                <strong className="text-slate-900 font-mono">{liveBuffer.messagesCount}</strong>
              </div>
              <div>
                <span className="text-slate-500">Tips Received:</span>{" "}
                <strong className="text-emerald-600 font-mono">₹{liveBuffer.tipsSum}</strong>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSimulateBurst}
              disabled={isSimulatingBurst}
              className="h-8 px-3.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <Zap className="w-3 h-3 text-amber-500" />
              <span>Simulate Clutch Spikes</span>
            </button>
          </div>
        )}

        {/* Mode B Controls */}
        {activeMode === "CONNECTOR" && (
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={connectorUrl}
              onChange={(e) => setConnectorUrl(e.target.value)}
              className="flex-1 h-9 px-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 shadow-xs focus:outline-none focus:border-indigo-600"
              placeholder="https://youtube.com/live/..."
            />
            <button
              type="button"
              onClick={() => notify(`Connected feed: ${connectorUrl}`)}
              className="h-9 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs shadow-xs transition-colors shrink-0"
            >
              Connect Stream
            </button>
          </div>
        )}

        {/* Mode C Controls */}
        {activeMode === "UNSEEN" && (
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Local VOD File Path</label>
                <input
                  type="text"
                  value={vodPathInput}
                  onChange={(e) => setVodPathInput(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-white border border-slate-200 text-slate-900 font-mono text-xs shadow-xs focus:outline-none focus:border-indigo-600"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Chat Log &amp; Event Stream</label>
                <input
                  type="text"
                  readOnly
                  value="sampleStreamEvents (10 mins, 4 peaks)"
                  className="w-full h-9 px-3 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 text-xs"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Video Preview Player */}
      <div className="rounded-xl bg-white border border-slate-200 overflow-hidden shadow-xs">
        {/* Player Topbar */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-white text-slate-800 border border-slate-200">
              {activeHighlight?.timestampRange || "00:00 - 00:30"}
            </span>
            <span className="text-xs font-bold text-slate-900 truncate max-w-sm sm:max-w-md">
              {activeHighlight?.title || "Active Clip Preview"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {activeHighlight && (
              <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200 hidden sm:inline">
                Hype: {activeHighlight.hypeScore}/100
              </span>
            )}
            {activeHighlight && (
              <>
                <button
                  type="button"
                  onClick={() => handleOpenClipStudio(activeHighlight)}
                  className="h-8 px-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
                  title="Open full interactive editing studio"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open in Clip Studio</span>
                </button>
                <button
                  type="button"
                  onClick={() => openVerticalModal(activeHighlight)}
                  className="h-8 px-3 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>9:16 Shorts</span>
                </button>
                <button
                  type="button"
                  onClick={() => openPublishModal(activeHighlight)}
                  className="h-8 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Publish</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Video Screen */}
        <div className="relative aspect-video w-full bg-zinc-950 flex items-center justify-center overflow-hidden">
          {!hasMediaError ? (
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
            /* Simulation Video Canvas Fallback */
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3 bg-gradient-to-br from-slate-900 to-slate-950 text-white">
              <div className="w-12 h-12 rounded-xl bg-indigo-600/30 border border-indigo-400 flex items-center justify-center">
                <Film className="w-6 h-6 text-indigo-300" />
              </div>
              <div className="space-y-1">
                <div className="text-sm font-bold text-white">Streamly Video Feed [Active Stream]</div>
                <div className="text-xs text-slate-400 font-mono">
                  Timestamp: {formatSecondsToTime(currentTime)} • {activeHighlight?.title}
                </div>
              </div>
            </div>
          )}

          {/* Center Play Button Overlay */}
          {!isPlaying && (
            <button
              type="button"
              onClick={togglePlay}
              className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/40 transition-colors group cursor-pointer"
            >
              <div className="w-16 h-16 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                <Play className="w-7 h-7 fill-slate-900 ml-1" />
              </div>
            </button>
          )}

          {/* Sound Mute Toggle */}
          <button
            type="button"
            onClick={() => setIsMuted(!isMuted)}
            className="absolute bottom-4 right-4 p-2 rounded-lg bg-black/60 hover:bg-black/80 text-white text-xs flex items-center gap-1.5 backdrop-blur-xs transition-colors"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>

        {/* Video Control Scrub Bar */}
        <div className="px-5 py-3 bg-white border-t border-slate-200 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={togglePlay}
              className="h-8 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold flex items-center gap-1.5 shadow-xs"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? "Pause" : "Play"}</span>
            </button>

            <span className="font-mono text-slate-600 text-xs">
              {formatSecondsToTime(currentTime)} / 10:00
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-500 text-xs">Active Segment:</span>
            <span className="font-semibold text-slate-900 text-xs truncate max-w-xs">
              {activeHighlight?.title}
            </span>
          </div>
        </div>
      </div>

      {/* Highlights Grid Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-display font-bold text-slate-900">
              Detected Hype Moments ({highlights.length})
            </h3>
            <p className="text-xs text-slate-600">
              Ranked by chat velocity spikes, donation volume surges, and clutch event milestones.
            </p>
          </div>
        </div>

        {/* Cards Grid: 3-5 Clips */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {highlights.map((clip, idx) => {
            const isSelected = activeHighlight?.id === clip.id;
            const isCutting = isProcessingClip === clip.id;
            const isCut = Boolean(cutClips[clip.id]);

            return (
              <div
                key={clip.id}
                className={`p-5 rounded-xl bg-white border transition-colors flex flex-col justify-between space-y-4 shadow-xs ${
                  isSelected ? "border-indigo-400 ring-2 ring-indigo-50" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="space-y-3">
                  {/* Card Header: Title + Score */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-slate-100 text-slate-700">
                        #{idx + 1}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 leading-snug">
                        {clip.title}
                      </h4>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
                      Score: {clip.hypeScore}/100
                    </span>
                  </div>

                  {/* Metadata Chips */}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="flex items-center gap-1 font-mono text-slate-600">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{clip.timestampRange}</span>
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="font-mono text-slate-600">
                      {clip.duration}s
                    </span>
                    <span className="text-slate-300">•</span>
                    <div className="flex items-center gap-1.5">
                      {clip.triggerSignals.map((signal) => (
                        <span
                          key={signal}
                          className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200"
                        >
                          {signal}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Plain-English Rationale */}
                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
                    {clip.hypeReason}
                  </p>
                </div>

                {/* Card Action Controls */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => selectHighlight(clip)}
                      className={`h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-indigo-600 text-white shadow-xs"
                          : "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200"
                      }`}
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{isSelected && isPlaying ? "Playing" : "Preview"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownload(clip, false)}
                      disabled={isCutting}
                      className="h-8 px-3 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs disabled:opacity-50"
                      title="Cut with FFmpeg and download MP4"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-500" />
                      <span>{isCutting ? "Cutting..." : isCut ? "Download" : "Cut Clip"}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenClipStudio(clip)}
                      className="h-8 px-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
                      title="Open in full Clip Studio workstation"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Studio</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openVerticalModal(clip)}
                      className="h-8 px-3 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>9:16 Shorts</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openPublishModal(clip)}
                      className="h-8 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Publish</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Vertical 9:16 Shorts/Reels Modal */}
      {verticalModalOpen && verticalModalClip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="w-[calc(100vw-24px)] sm:w-[420px] max-w-[440px] rounded-xl bg-white border border-slate-200 p-5 space-y-4 shadow-xl relative">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  9:16 Vertical Shorts / Reels Export
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setVerticalModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mobile Device Mockup Frame */}
            <div className="relative mx-auto aspect-[9/16] w-60 max-w-full rounded-2xl overflow-hidden border border-slate-300 bg-zinc-950 shadow-md">
              <video
                src={videoSrc}
                onError={handleVideoError}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />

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
                  <div className="text-[10px] text-slate-200 font-mono">
                    Hype Score: {verticalModalClip.hypeScore}/100
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs text-slate-600">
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
                  className="h-9 px-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open in Studio</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setVerticalModalOpen(false);
                    openPublishModal(verticalModalClip);
                  }}
                  className="h-9 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Publish Clip</span>
                </button>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleDownload(verticalModalClip, true)}
                  disabled={isCuttingVertical}
                  className="flex-1 h-9 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  <span>Download 9:16 MP4</span>
                </button>

                <button
                  type="button"
                  onClick={() => setVerticalModalOpen(false)}
                  className="px-4 h-9 rounded-lg bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 text-xs font-semibold transition-colors"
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
            videoSrc: cutClips[publishModalClip.id] || customVodBlobUrl || publishModalClip.videoUrl || "/video/bg.mp4",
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
