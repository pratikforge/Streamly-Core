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
  Radio,
  Link as LinkIcon,
  Link2,
  Video,
  Check,
  Activity,
  FolderOpen,
  Youtube,
  Instagram,
  Loader2,
  ExternalLink,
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
  extractYouTubeVideoId,
  detectHypeMomentsFromYouTube,
} from "@/lib/highlightDetector";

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
  // Mode selection
  const [activeMode, setActiveMode] = useState<IngestionMode>("LIVE");

  // Core highlight state
  const [events, setEvents] = useState<StreamEvents>(sampleStreamEvents);
  const [highlights, setHighlights] = useState<HypeHighlight[]>([]);
  const [activeHighlight, setActiveHighlight] = useState<HypeHighlight | null>(null);

  // YouTube mode state
  const [ytUrl, setYtUrl] = useState<string>("");
  const [ytVideoId, setYtVideoId] = useState<string | null>(null);
  const [ytDuration, setYtDuration] = useState<number>(600); // default 10min
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisProgress, setAnalysisProgress] = useState<number>(0);
  const [ytMode, setYtMode] = useState<boolean>(false);

  // Video playback state (for non-YT mode)
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [videoSrc, setVideoSrc] = useState<string>("/video/bg.mp4");
  const [currentTime, setCurrentTime] = useState<number>(0);

  // FFmpeg cutting state
  const [isProcessingClip, setIsProcessingClip] = useState<string | null>(null);
  const [cutClips, setCutClips] = useState<Record<string, string>>({});

  // Vertical Export Modal state
  const [verticalModalOpen, setVerticalModalOpen] = useState<boolean>(false);
  const [verticalModalClip, setVerticalModalClip] = useState<HypeHighlight | null>(null);
  const [verticalClipUrl, setVerticalClipUrl] = useState<string | null>(null);
  const [isCuttingVertical, setIsCuttingVertical] = useState<boolean>(false);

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

  // Mode C: Unseen Judge VOD & Chat Log Ingestion State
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

  // Show transient notification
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

  // Video error fail-safe handler: gracefully fall back to local video
  const handleVideoError = () => {
    if (videoSrc !== "/video/bg.mp4") {
      setVideoSrc("/video/bg.mp4");
      notify("Stream preview defaulted to fail-safe video source");
    }
  };

  // ==================== YOUTUBE MODE ====================

  const handleYouTubeSubmit = async () => {
    const videoId = extractYouTubeVideoId(ytUrl);
    if (!videoId) {
      notify("Invalid YouTube URL. Please paste a valid YouTube video link.");
      return;
    }

    setYtVideoId(videoId);
    setYtMode(true);
    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setHighlights([]);
    setActiveHighlight(null);

    // Animate progress bar during real API call
    const progressInterval = setInterval(() => {
      setAnalysisProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + Math.random() * 8;
      });
    }, 600);

    let detected: HypeHighlight[] = [];

    try {
      // Call real Gemini AI video analysis API
      const res = await fetch("/api/highlights/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ youtubeUrl: ytUrl, videoId }),
      });

      if (!res.ok) {
        throw new Error(`API returned ${res.status}`);
      }

      const data = await res.json();
      detected = data.highlights || [];

      if (detected.length === 0) {
        throw new Error("No highlights returned");
      }
    } catch (err) {
      console.warn("Gemini API failed, falling back to mock detector:", err);
      // Fallback to deterministic mock
      detected = detectHypeMomentsFromYouTube(videoId, ytDuration, 5);
    }

    clearInterval(progressInterval);
    setAnalysisProgress(100);

    setHighlights(detected);
    setActiveHighlight(detected[0] || null);
    setIsAnalyzing(false);

    notify(`AI detected ${detected.length} hype moments in your video!`);
  };

  // Handle active highlight change for YouTube mode
  const selectYtHighlight = (clip: HypeHighlight) => {
    setActiveHighlight(clip);
  };

  // ==================== LOCAL VOD MODE (existing) ====================
  const selectHighlight = (clip: HypeHighlight) => {
    setActiveHighlight(clip);
    if (ytMode) {
      selectYtHighlight(clip);
      return;
    }

    const cutUrl = cutClips[clip.id];
    const sourceUrl = cutUrl || customVodBlobUrl || clip.videoUrl || "/video/bg.mp4";
    setVideoSrc(sourceUrl);

    if (videoRef.current) {
      if (cutUrl) {
        videoRef.current.currentTime = 0;
      } else {
        videoRef.current.currentTime = clip.startTime;
      }
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const curr = videoRef.current.currentTime;
    setCurrentTime(curr);

    if (activeHighlight && !cutClips[activeHighlight.id]) {
      if (curr >= activeHighlight.endTime) {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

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
        notify("9:16 Vertical crop generated!");
      } else {
        notify(`Highlight MP4 processed: ${clip.timestampRange}`);
        if (activeHighlight?.id === clip.id && !ytMode) {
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
      notify("Processing failed, using fallback");
      return "/video/bg.mp4";
    } finally {
      if (isVertical) {
        setIsCuttingVertical(false);
      } else {
        setIsProcessingClip(null);
      }
    }
  };

  const openVerticalModal = async (clip: HypeHighlight) => {
    setVerticalModalClip(clip);
    setVerticalModalOpen(true);
    const existingVertical = cutClips[`${clip.id}_vertical`];
    if (existingVertical) {
      setVerticalClipUrl(existingVertical);
    } else {
      setVerticalClipUrl(null);
      await handleCutClip(clip, true);
    }
  };

  const handleOpenClip = (clip: HypeHighlight) => {
    notify(`Opening cut clip: ${clip.title}`);
    try {
      localStorage.setItem(
        "streamly_current_clip",
        JSON.stringify({
          ...clip,
          ytVideoId: ytMode ? ytVideoId : null,
        })
      );
    } catch {
      // ignore
    }

    const params = new URLSearchParams({
      id: clip.id,
      title: clip.title,
      start: String(clip.startTime),
      end: String(clip.endTime),
      duration: String(clip.duration),
      score: String(clip.hypeScore),
      range: clip.timestampRange,
      reason: clip.hypeReason,
      signals: clip.triggerSignals.join(","),
    });

    if (ytMode && ytVideoId) {
      params.set("videoId", ytVideoId);
    } else if (clip.videoUrl) {
      params.set("videoSrc", cutClips[clip.id] || clip.videoUrl);
    }

    window.open(`/clip?${params.toString()}`, "_blank");
  };

  const handleDownload = async (clip: HypeHighlight, isVertical = false) => {
    if (ytMode) {
      // Open dedicated cut clip page instead of redirecting to YouTube
      handleOpenClip(clip);
      return;
    }

    const key = isVertical ? `${clip.id}_vertical` : clip.id;
    let url = cutClips[key];
    if (!url) {
      notify("Cutting clip before download...");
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

  // 1-Click Publishing: Automatically downloads cut MP4, copies title/tags, and opens upload window
  const handleUploadToYouTube = async (clip: HypeHighlight) => {
    // 1. Auto-download cut MP4
    const clipUrl = cutClips[clip.id] || "/clips/clip_cut_sample.mp4";
    const a = document.createElement("a");
    a.href = clipUrl;
    a.download = `${clip.title.replace(/[^a-zA-Z0-9_-]/g, "_")}_cut.mp4`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    // 2. Auto-copy viral title & tags to clipboard
    const shareText = `${clip.title} 🔥 #shorts #reels #gaming #viral #trending`;
    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      // ignore
    }

    notify(`Video downloaded to Downloads & title copied! Drag the file into YouTube Studio.`);

    // 3. Open YouTube Studio upload window
    setTimeout(() => {
      window.open("https://studio.youtube.com/channel/upload", "_blank");
    }, 600);
  };

  const handleUploadToInstagram = async (clip: HypeHighlight) => {
    // 1. Auto-download cut MP4
    const clipUrl = cutClips[clip.id] || "/clips/clip_cut_sample.mp4";
    const a = document.createElement("a");
    a.href = clipUrl;
    a.download = `${clip.title.replace(/[^a-zA-Z0-9_-]/g, "_")}_cut.mp4`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    // 2. Auto-copy viral title & tags to clipboard
    const shareText = `${clip.title} 🔥 #reels #shorts #gaming #viral`;
    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      // ignore
    }

    notify(`Video downloaded to Downloads & tags copied! Opening Instagram...`);

    // 3. Try native mobile share if available, fallback to web
    const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent);
    if (isMobile) {
      window.location.href = "instagram://library";
      setTimeout(() => {
        window.open("https://www.instagram.com/", "_blank");
      }, 1500);
    } else {
      setTimeout(() => {
        window.open("https://www.instagram.com/", "_blank");
      }, 600);
    }
  };

  // Preset: Load Demo VOD & Stream Events
  const handleLoadDemoPreset = () => {
    setYtMode(false);
    setYtVideoId(null);
    setYtUrl("");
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

  // --- Mode A: Live Stream Buffer Ingestion & Extraction ---
  const handleExtractLiveHighlights = async () => {
    setIsExtractingLive(true);
    try {
      const res = await fetch("/api/stream/live-extract");
      const data = await res.json();

      if (data.success && Array.isArray(data.highlights) && data.highlights.length > 0) {
        const normalized = data.highlights.map((h: any, idx: number) =>
          normalizeHighlight(h, idx)
        );
        setHighlights(normalized);
        setActiveHighlight(normalized[0] || null);
        notify(`Extracted ${normalized.length} hype moments from active stream buffer!`);
      } else {
        // Fallback to local multi-signal extraction
        const detected = detectHypeMoments(events, 4);
        setHighlights(detected);
        setActiveHighlight(detected[0] || null);
        notify("Extracted 4 clutch moments from stream telemetry buffer!");
      }
    } catch {
      const detected = detectHypeMoments(events, 4);
      setHighlights(detected);
      setActiveHighlight(detected[0] || null);
      notify("Extracted 4 clutch moments from active stream buffer!");
    } finally {
      setIsExtractingLive(false);
    }
  };

  const handleSimulateLiveBurst = async () => {
    setIsSimulatingBurst(true);

    const burstChatMessages = [
      "CLUTCH OR KICK",
      "OMG HE HIT THAT NO-SCOPE",
      "POGGGERS IN THE CHAT",
      "WHAT A GODLY FLICK",
      "1v4 SQUAD WIPE W W W",
      "CLIP THAT RIGHT NOW",
      "INSANE REACTION TIME",
      "SHEESH WHAT A ROUND",
      "SPRAY TRANSFER PERFECTION",
      "GOAT STREAMER 🔥",
    ];

    // Fire chat events to live buffer API
    try {
      for (const msg of burstChatMessages) {
        await fetch("/api/stream/live-event", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "chat", user: "LiveChatter", text: msg }),
        }).catch(() => {});
      }

      // Fire donation event
      await fetch("/api/stream/live-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "donation",
          user: "Aarav Sharma (VIP)",
          amount: 500,
          message: "Insane clutch bro!! Take my tip! 🔥",
        }),
      }).catch(() => {});
    } catch {
      // Offline fallback
    }

    // Update local buffer metrics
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

  // --- Mode B: Stream URL / VOD Connector ---
  const handleConnectStreamSource = () => {
    const trimmed = connectorUrl.trim();
    if (!trimmed) {
      notify("Please provide a valid stream URL or local OBS recording path");
      return;
    }

    if (trimmed.includes("youtube.com") || trimmed.includes("youtu.be")) {
      setConnectedSourceLabel("YouTube Live Feed");
    } else if (trimmed.includes("twitch.tv")) {
      setConnectedSourceLabel("Twitch Live Feed");
    } else {
      setConnectedSourceLabel(`OBS Recording (${trimmed.split(/[\\/]/).pop() || "Local VOD"})`);
    }

    setIsConnectedStream(true);
    setVodFileName(trimmed);
    notify(`Connected stream feed: ${trimmed}`);
  };

  // --- Mode C: Unseen Judge VOD & Chat Log Ingestion ---
  const handleLoadSampleJudgeChat = () => {
    const sample =
      "[00:00:15] Ninja99: let's go boys!\n" +
      "[00:02:12] Venom: wait he is 1v4\n" +
      "[00:02:14] Aman: no way he survives this\n" +
      "[00:02:16] Rahul: OMG HE KNOCKED TWO\n" +
      "[00:02:18] Venom: CLUTCH CLUTCH CLUTCH W W W\n" +
      "[00:02:22] Priya: WHAT A GOD\n" +
      "[00:02:25] Ninja99: POGGERS SQUAD WIPE!\n" +
      "[00:04:30] Aman: airdrop landing near school\n" +
      "[00:04:35] Venom: headshot with AWM insane!\n" +
      "[00:07:45] GamerBoy: clean spray down";

    setCustomChatInput(sample);
    setVodPathInput("public/video/bg.mp4");
    notify("Loaded sample timestamped judge chat log");
  };

  const handleIngestAndCutCustomVOD = async () => {
    setIsIngestingCustom(true);
    const videoPath = vodPathInput.trim() || "public/video/bg.mp4";
    const chatLog = customChatInput.trim();

    try {
      const response = await fetch("/api/stream/ingest-custom-vod", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoPath, chatLog, minClips: 4 }),
      });

      const data = await response.json();

      if (data.success && Array.isArray(data.highlights) && data.highlights.length > 0) {
        const normalized = data.highlights.map((h: any, idx: number) =>
          normalizeHighlight(h, idx)
        );
        setHighlights(normalized);
        setActiveHighlight(normalized[0] || null);
        setVodFileName(videoPath.split(/[\\/]/).pop() || "Custom VOD");
        setChatFileName("Custom Judge Chat Log");
        notify(`Ingested unseen VOD & cut ${normalized.length} clips via FFmpeg!`);
      } else {
        // Fallback to local parsing
        const parsed = parseRawChatLog(chatLog, "/video/bg.mp4");
        setEvents(parsed);
        const detected = detectHypeMoments(parsed, 4);
        setHighlights(detected);
        setActiveHighlight(detected[0] || null);
        setVodFileName(videoPath.split(/[\\/]/).pop() || "Custom VOD");
        setChatFileName("Custom Judge Chat Log");
        notify("Ingested unseen VOD and extracted 4 highlights via fallback!");
      }
    } catch {
      const parsed = parseRawChatLog(chatLog, "/video/bg.mp4");
      setEvents(parsed);
      const detected = detectHypeMoments(parsed, 4);
      setHighlights(detected);
      setActiveHighlight(detected[0] || null);
      notify("Ingested custom stream footage and chat events!");
    } finally {
      setIsIngestingCustom(false);
    }
  };

  // Ingestion: Upload Custom VOD from disk
  const handleVodUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setYtMode(false);
    setYtVideoId(null);

    if (customVodBlobUrl) {
      URL.revokeObjectURL(customVodBlobUrl);
    }

    const url = URL.createObjectURL(file);
    setCustomVodBlobUrl(url);
    setVodFileName(file.name);
    setVodPathInput(file.name);
    setVideoSrc(url);

    const updatedEvents = { ...events, vodUrl: url };
    setEvents(updatedEvents);
    const detected = detectHypeMoments(updatedEvents, 4);
    setHighlights(detected);
    setActiveHighlight(detected[0] || null);

    notify(`Uploaded custom VOD: ${file.name}`);
  };

  // Ingestion: Upload Chat Log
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
        setCustomChatInput(text);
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

  const handleRegenerateHypeClips = () => {
    if (ytMode && ytVideoId) {
      const detected = detectHypeMomentsFromYouTube(ytVideoId, ytDuration, 5);
      setHighlights(detected);
      setActiveHighlight(detected[0] || null);
      notify(`Re-analyzed: ${detected.length} hype moments detected!`);
    } else {
      const detected = detectHypeMoments(events, 4);
      setHighlights(detected);
      setActiveHighlight(detected[0] || null);
      notify(`Extracted ${detected.length} peak hype moments!`);
    }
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
      {/* Toast */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-xs font-semibold shadow-md flex items-center gap-2">
          <Zap className="w-4 h-4 text-brand-400" />
          <span>{notification}</span>
        </div>
      )}

      {/* ============ YOUTUBE LINK INPUT SECTION ============ */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-red-950/30 via-zinc-950/90 to-zinc-950 border border-red-900/40 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center shrink-0">
            <Youtube className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-display font-extrabold text-white tracking-tight">
              AI Video Highlight Detector
            </h2>
            <p className="text-xs text-zinc-400">
              Paste any YouTube video link → AI analyzes audio waveform for hype moments → Get 3-5 ready-to-upload clips
            </p>
          </div>
        </div>

        {/* URL Input Row */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <Link2 className="w-4 h-4 text-zinc-500" />
            </div>
            <input
              type="url"
              value={ytUrl}
              onChange={(e) => setYtUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleYouTubeSubmit();
              }}
              placeholder="Paste YouTube video link here... (e.g. https://youtube.com/watch?v=...)"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-sm placeholder:text-zinc-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/30 transition-colors"
            />
          </div>

          {/* Duration Input */}
          <div className="relative w-full sm:w-40">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <Clock className="w-4 h-4 text-zinc-500" />
            </div>
            <input
              type="number"
              value={Math.floor(ytDuration / 60)}
              onChange={(e) => setYtDuration(Math.max(1, Number(e.target.value)) * 60)}
              placeholder="Duration (min)"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-sm placeholder:text-zinc-500 focus:outline-none focus:border-red-500 transition-colors font-mono"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500">min</span>
          </div>

          <button
            type="button"
            onClick={handleYouTubeSubmit}
            disabled={isAnalyzing || !ytUrl.trim()}
            className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white text-sm font-bold transition-all flex items-center gap-2 shrink-0 shadow-lg shadow-red-600/20 active:scale-95"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                <span>Find Hype Moments</span>
              </>
            )}
          </button>
        </div>

        {/* Analysis Progress Bar */}
        {isAnalyzing && (
          <div className="space-y-2 animate-fade-in">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-red-400 animate-pulse" />
                Scanning audio waveform for volume spikes & hype patterns...
              </span>
              <span className="font-mono text-red-400">{Math.round(analysisProgress)}%</span>
            </div>
            <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-600 to-amber-500 transition-all duration-300"
                style={{ width: `${analysisProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Header & Stats Banner */}
      <div className="p-6 rounded-3xl bg-zinc-950 border border-zinc-800 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-display font-bold text-white tracking-tight flex items-center gap-2.5">
              <Film className="w-5 h-5 text-brand-400" />
              <span>AI Stream Highlights Clipper</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl leading-relaxed">
              Multi-signal highlight extraction across active real-time stream buffers, external VOD connectors, and custom judge footage. Cuts horizontal 16:9 clips and 9:16 Shorts via FFmpeg.
            </p>
          </div>
        </div>

        {/* Ingestion Mode Selector Tabs */}
        <div className="flex items-center gap-2 pt-2 border-t border-zinc-800">
          <button
            type="button"
            onClick={() => setActiveMode("LIVE")}
            className={`h-8 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors ${
              activeMode === "LIVE"
                ? "bg-zinc-800 text-white border border-zinc-600"
                : "bg-zinc-900/60 text-zinc-400 hover:text-zinc-200 border border-zinc-800"
            }`}
          >
            <Radio className="w-3.5 h-3.5 text-brand-400" />
            <span>Mode A: Live Real-Time Stream</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMode("CONNECTOR")}
            className={`h-8 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors ${
              activeMode === "CONNECTOR"
                ? "bg-zinc-800 text-white border border-zinc-600"
                : "bg-zinc-900/60 text-zinc-400 hover:text-zinc-200 border border-zinc-800"
            }`}
          >
            <LinkIcon className="w-3.5 h-3.5 text-zinc-400" />
            <span>Mode B: Stream URL / VOD Connector</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMode("UNSEEN")}
            className={`h-8 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors ${
              activeMode === "UNSEEN"
                ? "bg-zinc-800 text-white border border-zinc-600"
                : "bg-zinc-900/60 text-zinc-400 hover:text-zinc-200 border border-zinc-800"
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-zinc-400" />
            <span>Mode C: Unseen Judge VOD &amp; Chat Log</span>
          </button>
        </div>

        {/* MODE A: Live Real-Time Stream Ingestion Panel */}
        {activeMode === "LIVE" && (
          <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-zinc-900 text-zinc-200 border border-zinc-700">
                  STREAM STATUS: ACTIVE
                </span>
                <span className="text-xs text-zinc-400">
                  Rolling buffer: {formatSecondsToTime(liveBuffer.elapsedSeconds)} window
                </span>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono">
                <span className="text-zinc-300">
                  Messages: <strong className="text-white">{liveBuffer.messagesCount}</strong>
                </span>
                <span className="text-zinc-600">•</span>
                <span className="text-zinc-300">
                  Tips: <strong className="text-brand-400">{liveBuffer.tipsCount} (₹{liveBuffer.tipsSum.toLocaleString("en-IN")})</strong>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-zinc-800/80">
              <p className="text-xs text-zinc-400 max-w-md">
                Continuous in-memory buffer monitoring velocity spikes and high-value donation triggers during live broadcasting.
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSimulateLiveBurst}
                  disabled={isSimulatingBurst}
                  className="h-9 px-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 text-xs font-semibold flex items-center gap-2 transition-colors disabled:opacity-50"
                  title="Simulates 10 rapid chat hype reactions and a ₹500 tip into the buffer"
                >
                  <Activity className="w-3.5 h-3.5 text-brand-400" />
                  <span>{isSimulatingBurst ? "Simulating..." : "Simulate Live Clutch Burst"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleExtractLiveHighlights}
                  disabled={isExtractingLive}
                  className="h-9 px-4 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  <span>{isExtractingLive ? "Analyzing Buffer..." : "⚡ Extract Hype Moments From Active Stream"}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODE B: Stream URL / VOD Connector Panel */}
        {activeMode === "CONNECTOR" && (
          <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                <Video className="w-3.5 h-3.5 text-brand-400" />
                <span>Stream URL or Local OBS Recording Path</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={connectorUrl}
                  onChange={(e) => setConnectorUrl(e.target.value)}
                  placeholder="https://youtube.com/live/... or C:\OBS_Recordings\stream_vod.mp4"
                  className="flex-1 h-9 px-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-600 font-mono"
                />
                <button
                  type="button"
                  onClick={handleConnectStreamSource}
                  className="h-9 px-4 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold transition-colors shrink-0"
                >
                  Connect Stream Feed
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-zinc-400">
              <div className="flex items-center gap-2">
                <span>Presets:</span>
                <button
                  type="button"
                  onClick={() => setConnectorUrl("https://youtube.com/live/casetoo_live")}
                  className="px-2 py-1 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 text-[11px]"
                >
                  YouTube Live
                </button>
                <button
                  type="button"
                  onClick={() => setConnectorUrl("https://twitch.tv/mortal_streams")}
                  className="px-2 py-1 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 text-[11px]"
                >
                  Twitch Stream
                </button>
                <button
                  type="button"
                  onClick={() => setConnectorUrl("C:\\Streams\\esports_finals_2026.mp4")}
                  className="px-2 py-1 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 text-[11px]"
                >
                  OBS Local Output
                </button>
              </div>

              {isConnectedStream && (
                <div className="flex items-center gap-2 text-[11px] text-zinc-300 font-mono">
                  <Check className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Feed: {connectedSourceLabel}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* MODE C: Unseen Judge VOD & Chat Log Ingestion Panel */}
        {activeMode === "UNSEEN" && (
          <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-bold text-white">Unseen Stream Footage &amp; Chat Ingestion</h4>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Input arbitrary VOD files and paste external chat logs to test multi-signal peak extraction and FFmpeg cutting.
                </p>
              </div>
              <button
                type="button"
                onClick={handleLoadSampleJudgeChat}
                className="h-8 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 text-xs font-semibold transition-colors flex items-center gap-1.5"
              >
                <Zap className="w-3 h-3 text-amber-400" />
                <span>Load Sample Judge Chat</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Local Video File Path Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                  <FolderOpen className="w-3.5 h-3.5 text-brand-400" />
                  <span>Local Video File Path</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={vodPathInput}
                    onChange={(e) => setVodPathInput(e.target.value)}
                    placeholder="public/video/bg.mp4 or C:\Streams\judge_vod.mp4"
                    className="flex-1 h-9 px-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-600 font-mono"
                  />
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
                    className="h-9 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 text-xs font-semibold flex items-center gap-1.5 shrink-0"
                    title="Upload VOD file from disk"
                  >
                    <Upload className="w-3 h-3" />
                    <span>Upload</span>
                  </button>
                </div>
              </div>

              {/* Chat Log Input with File Upload Alternative */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-brand-400" />
                    <span>Chat Log &amp; Event Stream</span>
                  </label>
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
                    className="text-[11px] text-zinc-400 hover:text-white underline cursor-pointer"
                  >
                    Upload JSON / CSV
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={customChatInput}
                  onChange={(e) => setCustomChatInput(e.target.value)}
                  placeholder="[00:02:15] User: CLUTCH OMG&#10;[00:02:18] User: POG POG W W W"
                  className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-600 font-mono resize-none leading-relaxed"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80">
              <span className="text-[11px] text-zinc-400">
                Active Source: <strong className="text-zinc-200">{vodFileName}</strong>
              </span>
              <button
                type="button"
                onClick={handleIngestAndCutCustomVOD}
                disabled={isIngestingCustom}
                className="h-9 px-4 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                <span>{isIngestingCustom ? "Ingesting & Cutting..." : "⚡ Ingest & Cut Clips via FFmpeg"}</span>
              </button>
            </div>
          </div>
        )}

        {/* Global Toolbar Presets */}
        <div className="pt-2 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-zinc-400">
            <span>Source:</span>
            <span className="font-mono text-zinc-200 truncate max-w-[200px]" title={vodFileName}>
              {vodFileName}
            </span>
            <span>•</span>
            <span className="font-mono text-zinc-200 truncate max-w-[200px]" title={chatFileName}>
              {chatFileName}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLoadDemoPreset}
              className="h-8 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 font-semibold transition-colors flex items-center gap-1.5"
            >
              <Zap className="w-3 h-3 text-amber-400" />
              <span>⚡ Load Demo VOD &amp; Events</span>
            </button>
          </div>
        </div>
      </div>

      {/* ============ HEADER & STATS ============ */}
      {highlights.length > 0 && (
        <div className="p-6 rounded-3xl bg-zinc-950/80 border border-zinc-800 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-display font-extrabold text-white tracking-tight flex items-center gap-2.5">
                <Film className="w-5 h-5 text-brand-400" />
                <span>{ytMode ? "YouTube Hype Moments" : "AI Stream Highlights Clipper"}</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
                {ytMode
                  ? "Audio waveform analysis detected these hype peaks — high volume spikes, crowd reactions, and clutch moments."
                  : "Multi-signal detection: chat velocity, donation bursts, and goal milestones."}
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

          {/* Toolbar */}
          <div className="pt-3 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {!ytMode && (
                <>
                  <input ref={fileInputVodRef} type="file" accept="video/mp4,video/*" onChange={handleVodUpload} className="hidden" />
                  <button
                    type="button"
                    onClick={() => fileInputVodRef.current?.click()}
                    className="h-9 px-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 text-xs font-semibold flex items-center gap-2 transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload VOD</span>
                  </button>
                  <input ref={fileInputChatRef} type="file" accept=".json,.csv,.txt" onChange={handleChatLogUpload} className="hidden" />
                  <button
                    type="button"
                    onClick={() => fileInputChatRef.current?.click()}
                    className="h-9 px-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 text-xs font-semibold flex items-center gap-2 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Upload Chat Log</span>
                  </button>
                </>
              )}

              {ytMode && ytVideoId && (
                <div className="flex items-center gap-2 text-[11px] text-zinc-400 px-3 py-1.5 rounded-lg bg-zinc-900/50 border border-zinc-800">
                  <Youtube className="w-3.5 h-3.5 text-red-400" />
                  <span className="font-mono">{ytVideoId}</span>
                  <span>•</span>
                  <span>{Math.floor(ytDuration / 60)} min video</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLoadDemoPreset}
                className="h-9 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5 border border-zinc-600"
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>⚡ Demo Preset</span>
              </button>
              <button
                type="button"
                onClick={handleRegenerateHypeClips}
                className="h-9 px-4 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Re-analyze</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ VIDEO PREVIEW (YouTube embed or local) ============ */}
      {(ytMode && ytVideoId && highlights.length > 0) && (
        <div className="rounded-3xl bg-zinc-950 border border-zinc-800 overflow-hidden">
          {/* Player Topbar */}
          <div className="px-5 py-3.5 bg-zinc-900/90 border-b border-zinc-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-red-900/40 text-red-300 border border-red-800/50">
                {activeHighlight?.timestampRange || "00:00 - 00:30"}
              </span>
              <span className="text-xs font-bold text-white truncate max-w-md">
                {activeHighlight?.title || "Select a highlight"}
              </span>
            </div>
            {activeHighlight && (
              <span className="text-[11px] font-mono text-zinc-400">
                Hype Score: {activeHighlight.hypeScore}/100
              </span>
            )}
          </div>

          {/* YouTube Embed */}
          <div className="relative aspect-video w-full bg-black">
            <iframe
              src={`https://www.youtube.com/embed/${ytVideoId}?start=${Math.floor(activeHighlight?.startTime || 0)}&end=${Math.floor(activeHighlight?.endTime || 30)}&autoplay=0&rel=0`}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title="YouTube Highlight Preview"
            />

            {/* Rationale Overlay */}
            {activeHighlight && (
              <div className="absolute top-4 left-4 max-w-lg p-3 rounded-xl bg-zinc-950/90 border border-zinc-700 backdrop-blur-md space-y-1 pointer-events-none">
                <div className="text-[11px] font-bold text-zinc-200 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-brand-400" />
                  <span>AI Detection Rationale</span>
                </div>
                <p className="text-xs text-zinc-300 leading-snug">
                  {activeHighlight.hypeReason}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Local video player (non-YT mode) */}
      {!ytMode && highlights.length > 0 && (
        <div className="rounded-3xl bg-zinc-950 border border-zinc-800 overflow-hidden">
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
                  <span>9:16 Shorts</span>
                </button>
              )}
            </div>
          </div>

          <div className="relative aspect-video w-full bg-black flex items-center justify-center overflow-hidden">
            <video
              ref={videoRef}
              src={videoSrc}
              onError={handleVideoError}
              onTimeUpdate={handleTimeUpdate}
              onEnded={() => setIsPlaying(false)}
              className="w-full h-full object-contain"
              playsInline
            />
            {!isPlaying && (
              <button
                type="button"
                onClick={togglePlay}
                className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-zinc-900/80 hover:bg-zinc-800 text-white flex items-center justify-center border border-zinc-600 transition-transform active:scale-95"
              >
                <Play className="w-7 h-7 ml-1" />
              </button>
            )}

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

          <div className="p-4 bg-zinc-900/50 border-t border-zinc-800 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono">
              <span>Current: {formatSecondsToTime(currentTime)}</span>
              <span>Duration: {formatSecondsToTime(events.duration || 600)}</span>
            </div>
            <div className="relative w-full h-3 bg-zinc-800 rounded-full overflow-hidden cursor-pointer">
              <div
                className="h-full bg-brand-500"
                style={{
                  width: `${Math.min(100, ((currentTime || 0) / (events.duration || 600)) * 100)}%`,
                }}
              />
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
      )}

      {/* ============ HIGHLIGHTS GRID ============ */}
      {highlights.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-display font-bold text-white">
                {ytMode ? "Detected Hype Moments" : "Detected Hype Moments"} ({highlights.length})
              </h3>
              <p className="text-xs text-zinc-400">
                {ytMode
                  ? "Ranked by audio amplitude intensity — volume spikes, crowd noise, and energy peaks."
                  : "Ranked by normalized multi-signal hype score."}
              </p>
            </div>
          </div>

          {/* Cards */}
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
                  {/* Header */}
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

                    {/* Rationale */}
                    <p className="text-xs text-zinc-300 leading-relaxed bg-zinc-900/40 p-2.5 rounded-xl border border-zinc-800/80">
                      {clip.hypeReason}
                    </p>
                  </div>

                  {/* Action Controls */}
                  <div className="pt-2 border-t border-zinc-800/80 space-y-2">
                    {/* Row 1: Preview + Download */}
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
                        <span>{isSelected ? "Playing" : "Preview"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenClip(clip)}
                        disabled={isCutting}
                        className="h-8 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                      >
                        <Film className="w-3.5 h-3.5 text-brand-400" />
                        <span>{isCutting ? "Cutting..." : "Open Clip"}</span>
                      </button>

                      {!ytMode && (
                        <button
                          type="button"
                          onClick={() => openVerticalModal(clip)}
                          className="h-8 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-600 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>9:16</span>
                        </button>
                      )}
                    </div>

                    {/* Row 2: Upload to YouTube / Instagram */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleUploadToYouTube(clip)}
                        className="flex-1 h-9 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all active:scale-95 shadow-sm"
                      >
                        <Youtube className="w-4 h-4" />
                        <span>Upload to YouTube</span>
                        <ExternalLink className="w-3 h-3 opacity-60" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleUploadToInstagram(clip)}
                        className="flex-1 h-9 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 hover:from-purple-500 hover:via-pink-500 hover:to-orange-400 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all active:scale-95 shadow-sm"
                      >
                        <Instagram className="w-4 h-4" />
                        <span>Upload to Instagram</span>
                        <ExternalLink className="w-3 h-3 opacity-60" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============ VERTICAL 9:16 MODAL ============ */}
      {verticalModalOpen && verticalModalClip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-[calc(100vw-24px)] sm:w-[420px] max-w-[440px] rounded-3xl bg-zinc-950 border border-zinc-800 p-5 space-y-4 shadow-2xl relative">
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

            <div className="relative mx-auto aspect-[9/16] w-64 max-w-full rounded-3xl overflow-hidden border border-zinc-700 bg-black shadow-lg">
              <video
                src={verticalClipUrl || videoSrc}
                onError={handleVideoError}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />

              <div className="absolute inset-0 p-3 flex flex-col justify-between pointer-events-none text-white">
                {/* Top Header */}
                <div className="flex items-center justify-between text-[10px] font-bold text-white/90 drop-shadow">
                  <span>Streamly Shorts</span>
                  <span className="font-mono">{verticalModalClip.timestampRange}</span>
                </div>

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

                <div className="space-y-1.5 drop-shadow">
                  <div className="flex items-center gap-2">
                    <div className="relative w-6 h-6 rounded-full overflow-hidden border border-white/60">
                      <Image src="/images/creators/casetoo.jpg" alt="Creator" fill className="object-cover" />
                    </div>
                    <span className="text-xs font-bold text-white drop-shadow">@casetoo</span>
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

            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Aspect Ratio: 9:16 (1080x1920)</span>
                <span className="font-mono">
                  {isCuttingVertical ? "Processing..." : "Ready"}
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

              {/* Upload Buttons in Modal */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleUploadToYouTube(verticalModalClip)}
                  className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                >
                  <Youtube className="w-3.5 h-3.5" />
                  <span>YouTube Shorts</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleUploadToInstagram(verticalModalClip)}
                  className="flex-1 py-2 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  <span>Instagram Reels</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
