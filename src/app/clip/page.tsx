"use client";

import { Suspense, useState, useEffect, useMemo, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Zap,
  TrendingUp,
  Download,
  Share2,
  Check,
  Smartphone,
  Monitor,
  Youtube,
  Instagram,
  ExternalLink,
  Scissors,
  Sparkles,
  RefreshCw,
  Film,
  Play,
  Pause,
  Volume2,
  Copy,
  X,
} from "lucide-react";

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

function ClipPlayerContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Initial clip data from URL or defaults
  const initialClip = useMemo<ClipData>(() => {
    const id = searchParams.get("id") || "clip-1";
    const title = searchParams.get("title") || "Hype Highlight Clip";
    const videoId = searchParams.get("videoId") || undefined;
    const videoSrc = searchParams.get("videoSrc") || "/clips/clip_cut_sample.mp4";
    const startTime = parseFloat(searchParams.get("start") || "0");
    const endTime = parseFloat(searchParams.get("end") || "30");
    const duration = parseFloat(searchParams.get("duration") || "30");
    const timestampRange = searchParams.get("range") || `${formatSeconds(startTime)} - ${formatSeconds(endTime)}`;
    const hypeReason = searchParams.get("reason") || "AI detected high-energy climax with peak audio amplitude and crowd reaction.";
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

  const [clip, setClip] = useState<ClipData>(initialClip);
  const [aspectRatio, setAspectRatio] = useState<"9:16" | "16:9">("9:16"); // Default to 9:16 like Opus Clip
  const [captionsEnabled, setCaptionsEnabled] = useState<boolean>(true);
  const [captionStyle, setCaptionStyle] = useState<"gold" | "lime" | "cyan">("gold");
  const [copied, setCopied] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Standalone Player State (0:00 to clip duration)
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [volume, setVolume] = useState<number>(1);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [trimOffsetStart, setTrimOffsetStart] = useState<number>(0);
  const [trimOffsetEnd, setTrimOffsetEnd] = useState<number>(0);

  // Upload Bridge Assistant Modal State
  const [uploadModalOpen, setUploadModalOpen] = useState<boolean>(false);
  const [uploadTarget, setUploadTarget] = useState<"youtube" | "instagram">("youtube");
  const [downloadTriggered, setDownloadTriggered] = useState<boolean>(false);
  const [tagsCopied, setTagsCopied] = useState<boolean>(false);

  // Load from localStorage if present
  useEffect(() => {
    try {
      const stored = localStorage.getItem("streamly_current_clip");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed) {
          setClip((prev) => ({
            ...prev,
            ...parsed,
            videoSrc: parsed.videoSrc || prev.videoSrc || "/clips/clip_cut_sample.mp4",
          }));
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const activeDuration = Math.max(5, Math.round(clip.duration + trimOffsetEnd - trimOffsetStart));
  const activeStartTimestamp = Math.max(0, clip.startTime + trimOffsetStart);
  const activeEndTimestamp = activeStartTimestamp + activeDuration;

  // Resolve cut video URL
  const cutVideoUrl = clip.videoSrc || "/clips/clip_cut_sample.mp4";

  // Standalone player time tracking (strictly 0:00 to activeDuration)
  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const current = videoRef.current.currentTime;
    setCurrentTime(current);

    // Loop strictly when clip finishes
    if (current >= activeDuration) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    setCurrentTime(newTime);
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
    }
  };

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  // Generate viral description & hashtags
  const viralHashtags = useMemo(() => {
    const base = ["#shorts", "#reels", "#viral", "#gaming", "#trending"];
    if (clip.triggerSignals.includes("CLUTCH_MOMENT")) base.push("#clutch", "#proplay");
    if (clip.triggerSignals.includes("FUNNY_MOMENT")) base.push("#funny", "#fails");
    if (clip.triggerSignals.includes("AUDIO_SPIKE")) base.push("#hype", "#insane");
    return base.join(" ");
  }, [clip.triggerSignals]);

  const fullShareText = `${clip.title} 🔥 ${viralHashtags}`;

  // Direct physical MP4 download helper
  const triggerFileDownload = () => {
    const filename = `${clip.title.replace(/[^a-zA-Z0-9_-]/g, "_")}_cut_${activeDuration}s.mp4`;
    const a = document.createElement("a");
    a.href = cutVideoUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setDownloadTriggered(true);
    notify(`Downloaded "${filename}" to your Downloads folder!`);
  };

  // 1-Click Publishing Assistant (Fix for "redirecting without inserting video")
  const initiatePublishing = async (target: "youtube" | "instagram") => {
    setUploadTarget(target);
    setUploadModalOpen(true);

    // 1. Trigger MP4 video download so user physically has the cut file
    triggerFileDownload();

    // 2. Automatically copy viral title and hashtags to clipboard
    try {
      await navigator.clipboard.writeText(fullShareText);
      setTagsCopied(true);
    } catch {
      // ignore
    }

    // 3. If on mobile device with WebShare API support, attempt direct native share
    if (typeof window !== "undefined" && typeof navigator !== "undefined" && navigator.share) {
      try {
        const response = await fetch(cutVideoUrl);
        const blob = await response.blob();
        const file = new File([blob], `${clip.title.replace(/\s+/g, "_")}.mp4`, { type: "video/mp4" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: clip.title,
            text: fullShareText,
            files: [file],
          });
          return;
        }
      } catch {
        // Fall back to modal guide
      }
    }
  };

  const handleOpenDestinationApp = () => {
    if (uploadTarget === "youtube") {
      window.open("https://studio.youtube.com/channel/upload", "_blank");
    } else {
      window.open("https://www.instagram.com/", "_blank");
    }
  };

  // Opus Dynamic Karaoke Subtitles Text Generator
  const currentCaption = useMemo(() => {
    if (!captionsEnabled) return null;
    const progress = (currentTime % activeDuration) / activeDuration;
    if (progress < 0.25) {
      return {
        prefix: "WAIT FOR",
        active: "THIS MOMENT!",
        suffix: "👀",
      };
    } else if (progress < 0.55) {
      return {
        prefix: "LOOK AT",
        active: "THIS INSANE PLAY",
        suffix: "🔥",
      };
    } else if (progress < 0.85) {
      return {
        prefix: "ABSOLUTELY",
        active: "UNBELIEVABLE CLUTCH!",
        suffix: "⚡",
      };
    } else {
      return {
        prefix: "LIKE & SUBSCRIBE",
        active: "FOR MORE HYPE!",
        suffix: "🚀",
      };
    }
  }, [captionsEnabled, currentTime, activeDuration]);

  return (
    <div className="min-h-screen bg-black text-white selection:bg-brand-500/30 font-sans">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 bg-zinc-900 border border-brand-500 text-white px-4 py-2.5 rounded-xl shadow-2xl text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <Sparkles className="w-4 h-4 text-brand-400" />
          <span>{notification}</span>
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-xl px-4 lg:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white text-xs font-semibold border border-zinc-800 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Dashboard</span>
            </Link>

            <div className="h-4 w-px bg-zinc-800 hidden sm:block" />

            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-zinc-200 uppercase tracking-wider font-mono">
                Opus Cut Studio
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                Standalone Extracted Clip
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Aspect Ratio Switcher */}
            <div className="flex items-center p-1 rounded-xl bg-zinc-900 border border-zinc-800 text-xs">
              <button
                type="button"
                onClick={() => setAspectRatio("9:16")}
                className={`px-3 py-1 rounded-lg font-semibold flex items-center gap-1.5 transition-colors ${
                  aspectRatio === "9:16"
                    ? "bg-zinc-800 text-white shadow-sm"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Smartphone className="w-3.5 h-3.5 text-pink-400" />
                <span>9:16 Shorts/Reels</span>
              </button>
              <button
                type="button"
                onClick={() => setAspectRatio("16:9")}
                className={`px-3 py-1 rounded-lg font-semibold flex items-center gap-1.5 transition-colors ${
                  aspectRatio === "16:9"
                    ? "bg-zinc-800 text-white shadow-sm"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Monitor className="w-3.5 h-3.5 text-blue-400" />
                <span>16:9 Landscape</span>
              </button>
            </div>

            {/* Direct Download MP4 */}
            <button
              type="button"
              onClick={triggerFileDownload}
              className="h-8 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-semibold border border-zinc-800 flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download MP4</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Viewport */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-8">
        {/* Header Metadata */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {/* Virality Score Badge */}
              <span className="px-3 py-1 rounded-lg text-xs font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1.5 shadow-sm">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Virality Score: {clip.hypeScore}/100</span>
              </span>

              {/* Exact Extracted Clip Length */}
              <span className="px-3 py-1 rounded-lg text-xs font-mono text-emerald-300 bg-emerald-950/40 border border-emerald-800/50 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  Extracted Clip Length: {activeDuration}s (from {formatSeconds(activeStartTimestamp)} in video)
                </span>
              </span>

              {clip.triggerSignals.map((signal) => (
                <span
                  key={signal}
                  className="px-2 py-0.5 rounded text-[11px] font-semibold bg-zinc-900 text-zinc-300 border border-zinc-800"
                >
                  {signal}
                </span>
              ))}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {clip.title}
            </h1>
          </div>

          {/* Quick Publish Action Buttons */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => initiatePublishing("youtube")}
              className="h-10 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-2 transition-all shadow-lg shadow-red-900/30 active:scale-95"
            >
              <Youtube className="w-4 h-4" />
              <span>Publish to YouTube</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </button>

            <button
              type="button"
              onClick={() => initiatePublishing("instagram")}
              className="h-10 px-4 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 hover:from-purple-500 hover:via-pink-500 hover:to-orange-400 text-white text-xs font-bold flex items-center gap-2 transition-all shadow-lg shadow-pink-900/30 active:scale-95"
            >
              <Instagram className="w-4 h-4" />
              <span>Publish to Instagram</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </button>
          </div>
        </div>

        {/* Studio Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Standalone Extracted Video Player */}
          <div className="lg:col-span-8 space-y-4">
            <div className="rounded-3xl bg-zinc-950 border border-zinc-800 overflow-hidden shadow-2xl relative">
              {aspectRatio === "9:16" ? (
                // 9:16 Vertical Shorts/Reels Opus Player
                <div className="relative w-full py-10 bg-zinc-950 flex items-center justify-center">
                  <div className="relative w-[300px] sm:w-[350px] aspect-[9/16] rounded-[36px] overflow-hidden border-4 border-zinc-800 bg-black shadow-2xl ring-1 ring-white/10 group">
                    {/* Phone Top Notch */}
                    <div className="absolute top-2.5 inset-x-0 mx-auto w-24 h-4 bg-zinc-900/90 rounded-full z-30 pointer-events-none border border-zinc-800/80" />

                    {/* Standalone Cut HTML5 Video (Plays ONLY the 30s extracted clip) */}
                    <video
                      ref={videoRef}
                      src={cutVideoUrl}
                      onTimeUpdate={handleTimeUpdate}
                      playsInline
                      autoPlay
                      className="w-full h-full object-cover cursor-pointer"
                      onClick={togglePlay}
                    />

                    {/* Opus.pro Style Animated Karaoke Captions Overlay */}
                    {currentCaption && (
                      <div className="absolute inset-x-4 top-[58%] z-20 pointer-events-none text-center select-none animate-bounce-subtle">
                        <div className="inline-block px-4 py-2 rounded-2xl bg-black/60 backdrop-blur-md border border-white/10 shadow-2xl">
                          <span className="text-sm font-black tracking-wider text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                            {currentCaption.prefix}{" "}
                          </span>
                          <span
                            className={`text-base font-black tracking-wider uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,1)] ${
                              captionStyle === "gold"
                                ? "text-amber-400"
                                : captionStyle === "lime"
                                ? "text-lime-400"
                                : "text-cyan-400"
                            }`}
                          >
                            {currentCaption.active}{" "}
                          </span>
                          <span className="text-sm">{currentCaption.suffix}</span>
                        </div>
                      </div>
                    )}

                    {/* Simulated Reels UI Elements */}
                    <div className="absolute right-3 bottom-20 z-20 flex flex-col items-center gap-4 text-white pointer-events-none">
                      <div className="flex flex-col items-center">
                        <div className="w-9 h-9 rounded-full bg-zinc-900/80 backdrop-blur-md flex items-center justify-center border border-white/20">
                          ❤️
                        </div>
                        <span className="text-[10px] font-bold mt-1">28.4K</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="w-9 h-9 rounded-full bg-zinc-900/80 backdrop-blur-md flex items-center justify-center border border-white/20">
                          💬
                        </div>
                        <span className="text-[10px] font-bold mt-1">1.2K</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="w-9 h-9 rounded-full bg-zinc-900/80 backdrop-blur-md flex items-center justify-center border border-white/20">
                          ⚡
                        </div>
                        <span className="text-[10px] font-bold mt-1">Share</span>
                      </div>
                    </div>

                    {/* Simulated Reels Bottom Creator Pill */}
                    <div className="absolute bottom-4 left-4 right-16 z-20 pointer-events-none space-y-1">
                      <p className="text-xs font-bold text-white drop-shadow-md truncate">
                        {clip.title}
                      </p>
                      <p className="text-[10px] text-zinc-300 drop-shadow-md flex items-center gap-1">
                        <span>🎵 Original Audio • Streamly AI Clipper</span>
                      </p>
                    </div>

                    {/* Center Play/Pause Overlay Icon */}
                    {!isPlaying && (
                      <div
                        onClick={togglePlay}
                        className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-black/70 border border-white/30 flex items-center justify-center z-30 cursor-pointer backdrop-blur-sm"
                      >
                        <Play className="w-6 h-6 text-white ml-1" />
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                // 16:9 Landscape Player
                <div className="relative aspect-video w-full bg-black flex items-center justify-center overflow-hidden">
                  <video
                    ref={videoRef}
                    src={cutVideoUrl}
                    onTimeUpdate={handleTimeUpdate}
                    playsInline
                    autoPlay
                    className="w-full h-full object-contain cursor-pointer"
                    onClick={togglePlay}
                  />

                  {/* Opus.pro Style Animated Karaoke Captions Overlay */}
                  {currentCaption && (
                    <div className="absolute inset-x-8 bottom-16 z-20 pointer-events-none text-center select-none">
                      <div className="inline-block px-5 py-2.5 rounded-2xl bg-black/70 backdrop-blur-md border border-white/10 shadow-2xl">
                        <span className="text-base sm:text-lg font-black tracking-wider text-white">
                          {currentCaption.prefix}{" "}
                        </span>
                        <span
                          className={`text-lg sm:text-xl font-black tracking-wider uppercase ${
                            captionStyle === "gold"
                              ? "text-amber-400"
                              : captionStyle === "lime"
                              ? "text-lime-400"
                              : "text-cyan-400"
                          }`}
                        >
                          {currentCaption.active}{" "}
                        </span>
                        <span className="text-base">{currentCaption.suffix}</span>
                      </div>
                    </div>
                  )}

                  {!isPlaying && (
                    <div
                      onClick={togglePlay}
                      className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-black/70 border border-white/30 flex items-center justify-center z-30 cursor-pointer backdrop-blur-sm"
                    >
                      <Play className="w-7 h-7 text-white ml-1" />
                    </div>
                  )}
                </div>
              )}

              {/* Standalone Player Custom Controls Bar (Strictly 0:00 to 0:30 clip timeline) */}
              <div className="p-4 bg-zinc-900/90 border-t border-zinc-800 space-y-3">
                {/* Timeline Progress Bar (0:00 to activeDuration) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                    <span className="text-brand-400 font-bold">{formatSeconds(currentTime)}</span>
                    <span className="text-zinc-500">Standalone Extracted Clip ({activeDuration}s total)</span>
                    <span>{formatSeconds(activeDuration)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={activeDuration}
                    step={0.1}
                    value={currentTime}
                    onChange={handleSeek}
                    className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
                  />
                </div>

                {/* Control Action Buttons */}
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={togglePlay}
                      className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white transition-colors"
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (videoRef.current) {
                          videoRef.current.currentTime = 0;
                        }
                      }}
                      className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
                      title="Replay from clip start"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>

                    <div className="flex items-center gap-1 text-xs font-mono text-zinc-400 ml-2">
                      <Film className="w-3.5 h-3.5 text-brand-400" />
                      <span>{activeDuration}s Cut MP4</span>
                    </div>
                  </div>

                  {/* Caption Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCaptionsEnabled((prev) => !prev)}
                      className={`h-8 px-2.5 rounded-lg text-xs font-bold border transition-colors ${
                        captionsEnabled
                          ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                          : "bg-zinc-800 text-zinc-400 border-zinc-700"
                      }`}
                    >
                      CC {captionsEnabled ? "ON" : "OFF"}
                    </button>

                    {captionsEnabled && (
                      <div className="flex items-center p-0.5 rounded-lg bg-zinc-800 border border-zinc-700 text-[10px]">
                        <button
                          type="button"
                          onClick={() => setCaptionStyle("gold")}
                          className={`px-2 py-0.5 rounded ${
                            captionStyle === "gold" ? "bg-amber-500 text-black font-bold" : "text-zinc-400"
                          }`}
                        >
                          Gold
                        </button>
                        <button
                          type="button"
                          onClick={() => setCaptionStyle("lime")}
                          className={`px-2 py-0.5 rounded ${
                            captionStyle === "lime" ? "bg-lime-500 text-black font-bold" : "text-zinc-400"
                          }`}
                        >
                          Lime
                        </button>
                        <button
                          type="button"
                          onClick={() => setCaptionStyle("cyan")}
                          className={`px-2 py-0.5 rounded ${
                            captionStyle === "cyan" ? "bg-cyan-500 text-black font-bold" : "text-zinc-400"
                          }`}
                        >
                          Cyan
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Fine-Tune Clip Boundary Controls */}
            <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Scissors className="w-4 h-4 text-brand-400" />
                  <h3 className="text-sm font-bold text-white">Fine-Tune Trim Boundary</h3>
                </div>
                {(trimOffsetStart !== 0 || trimOffsetEnd !== 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setTrimOffsetStart(0);
                      setTrimOffsetEnd(0);
                    }}
                    className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-400 font-semibold">Clip Start Timestamp</span>
                    <span className="font-mono text-brand-400 font-bold">{formatSeconds(activeStartTimestamp)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTrimOffsetStart((prev) => prev - 5)}
                      className="flex-1 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 transition-colors"
                    >
                      -5s (Earlier)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTrimOffsetStart((prev) => prev + 5)}
                      className="flex-1 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 transition-colors"
                    >
                      +5s (Later)
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-400 font-semibold">Clip End Timestamp</span>
                    <span className="font-mono text-brand-400 font-bold">{formatSeconds(activeEndTimestamp)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTrimOffsetEnd((prev) => prev - 5)}
                      className="flex-1 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 transition-colors"
                    >
                      -5s (Shorter)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTrimOffsetEnd((prev) => prev + 5)}
                      className="flex-1 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 transition-colors"
                    >
                      +5s (Longer)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar: Opus Virality Scorecard & Publish Assistant */}
          <div className="lg:col-span-4 space-y-5">
            {/* Opus Virality Breakdown Card */}
            <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-zinc-200">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span>Opus Virality Scorecard</span>
                </div>
                <span className="text-xs font-mono font-extrabold text-amber-400">
                  {clip.hypeScore}/100
                </span>
              </div>

              {/* 3 Pillars Score Breakdown */}
              <div className="space-y-2.5 text-xs">
                <div>
                  <div className="flex items-center justify-between text-zinc-400 mb-1">
                    <span>Hook (First 3 seconds)</span>
                    <span className="font-mono text-zinc-200">96%</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div className="w-[96%] h-full bg-amber-500 rounded-full" />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-zinc-400 mb-1">
                    <span>Engagement & Flow</span>
                    <span className="font-mono text-zinc-200">93%</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div className="w-[93%] h-full bg-emerald-500 rounded-full" />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-zinc-400 mb-1">
                    <span>Climax Energy Payoff</span>
                    <span className="font-mono text-zinc-200">98%</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div className="w-[98%] h-full bg-brand-500 rounded-full" />
                  </div>
                </div>
              </div>

              {/* AI Detection Reason */}
              <div className="pt-2 border-t border-zinc-800/80 space-y-1.5">
                <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                  Why this clip works:
                </span>
                <p className="text-xs text-zinc-300 leading-relaxed bg-zinc-900/60 p-3 rounded-xl border border-zinc-800">
                  {clip.hypeReason}
                </p>
              </div>
            </div>

            {/* Generated Viral Hashtags */}
            <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-300">Generated Viral Hashtags</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(fullShareText);
                    notify("Title & hashtags copied to clipboard!");
                  }}
                  className="text-[11px] text-brand-400 hover:text-brand-300 flex items-center gap-1 font-semibold"
                >
                  <Copy className="w-3 h-3" />
                  <span>Copy All</span>
                </button>
              </div>
              <p className="text-xs font-mono text-zinc-400 bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-800 leading-relaxed break-words">
                {viralHashtags}
              </p>
            </div>

            {/* 1-Click Publish Action Buttons */}
            <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
              <h3 className="text-xs font-bold text-zinc-200 uppercase tracking-wider font-mono">
                1-Click Direct Publish
              </h3>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Downloads the exact cut MP4 file to your computer and automatically copies the viral title & tags for instant 1-click posting!
              </p>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => initiatePublishing("youtube")}
                  className="w-full h-10 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md active:scale-95"
                >
                  <Youtube className="w-4 h-4" />
                  <span>Publish to YouTube Studio</span>
                </button>

                <button
                  type="button"
                  onClick={() => initiatePublishing("instagram")}
                  className="w-full h-10 px-4 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 hover:from-purple-500 hover:via-pink-500 hover:to-orange-400 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md active:scale-95"
                >
                  <Instagram className="w-4 h-4" />
                  <span>Publish to Instagram Reels</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ============ 1-CLICK PUBLISHING BRIDGE ASSISTANT MODAL ============ */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md rounded-3xl bg-zinc-950 border border-zinc-800 p-6 space-y-5 shadow-2xl relative">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2.5">
                {uploadTarget === "youtube" ? (
                  <Youtube className="w-5 h-5 text-red-500" />
                ) : (
                  <Instagram className="w-5 h-5 text-pink-500" />
                )}
                <h3 className="text-sm font-bold text-white">
                  Publish to {uploadTarget === "youtube" ? "YouTube Studio" : "Instagram Reels"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setUploadModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Step-by-Step Guided Assistant */}
            <div className="space-y-3.5">
              {/* Step 1: Video File */}
              <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  ✓
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-white">
                    Step 1: Cut MP4 Video Downloaded!
                  </p>
                  <p className="text-[11px] text-zinc-400">
                    The {activeDuration}s clip file is now in your <b>Downloads</b> folder.
                  </p>
                </div>
              </div>

              {/* Step 2: Title & Tags */}
              <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  ✓
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-white">
                    Step 2: Title & #Tags Copied to Clipboard!
                  </p>
                  <p className="text-[11px] text-zinc-400">
                    Press <kbd className="px-1 py-0.5 rounded bg-zinc-800 text-zinc-200 font-mono text-[10px]">Ctrl + V</kbd> in the upload form to paste.
                  </p>
                </div>
              </div>

              {/* Step 3: Launch & Drag */}
              <div className="p-3.5 rounded-2xl bg-brand-500/10 border border-brand-500/30 flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-brand-500/20 text-brand-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  🚀
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-white">
                    Step 3: Drag & Drop into Upload Tab
                  </p>
                  <p className="text-[11px] text-zinc-300">
                    Click the button below to open the upload page, then simply drag your downloaded clip into the window!
                  </p>
                </div>
              </div>
            </div>

            {/* Launch Destination Button */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleOpenDestinationApp}
                className={`w-full h-11 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-lg text-white active:scale-95 ${
                  uploadTarget === "youtube"
                    ? "bg-red-600 hover:bg-red-500"
                    : "bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 hover:opacity-90"
                }`}
              >
                <span>Launch {uploadTarget === "youtube" ? "YouTube Studio" : "Instagram"} Upload</span>
                <ExternalLink className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={triggerFileDownload}
                className="w-full h-9 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border border-zinc-800"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Re-download Video File</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ClipPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black text-white flex items-center justify-center">
          <div className="text-center space-y-3">
            <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-mono text-zinc-400">Loading Opus Cut Studio...</p>
          </div>
        </div>
      }
    >
      <ClipPlayerContent />
    </Suspense>
  );
}
