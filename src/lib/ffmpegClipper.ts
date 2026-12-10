import fs from "fs";
import path from "path";
import { execFile } from "child_process";
import { promisify } from "util";
import {
  LayoutMode,
  generateLayoutFilterGraph,
} from "./videoLayoutEngine";
import {
  generateAssScript,
  SubtitlePresetId,
  SubtitleToken,
} from "./subtitleEngine";
import {
  calculateIoU,
  score3ActVirality,
} from "./viralityJudge";
import type {
  FacecamPosition,
  HighlightCandidate,
} from "@/types/caadpContracts";
import { workerPool, QueueSaturatedError } from "./workerPool";

const execFileAsync = promisify(execFile);

export interface VideoMetadata {
  width: number;
  height: number;
  duration: number;
  hasAudio: boolean;
}

export interface CaptionOptions {
  text?: string;
  tokens?: SubtitleToken[];
  presetId?: SubtitlePresetId;
}

export interface ClipOptions {
  vodPath?: string;
  startTime: number;
  duration: number;
  clipId: string;
  vertical?: boolean;
  layoutMode?: LayoutMode;
  facecamPosition?: FacecamPosition;
  centroidX?: number;
  subtitleAssPath?: string;
  captions?: boolean | CaptionOptions;
  signal?: AbortSignal;
}

export interface ClipResult {
  clipUrl: string;
  status: "SUCCESS" | "CACHED";
  duration: number;
  isVertical: boolean;
  layoutMode: LayoutMode;
  facecamPosition: FacecamPosition;
  width: number;
  height: number;
  outputPath?: string;
  message?: string;
}

export interface AudioPeak {
  timestamp: number;
  volumeDb?: number;
  label?: string;
}

/**
 * Validates and resolves input VOD paths with strict canonical path sandboxing.
 * Blocks all directory traversal attempts (e.g. ../../../../etc/passwd).
 */
export function validateAndResolveInputPath(inputPath?: string): {
  valid: boolean;
  resolvedPath?: string;
  error?: string;
} {
  if (!inputPath) {
    return { valid: false, error: "Invalid Path: Input video path is required" };
  }

  // 1. Explicit traversal pattern check
  if (inputPath.includes("..") || inputPath.includes("%2e%2e")) {
    return { valid: false, error: "Invalid Path: Directory traversal detected" };
  }

  const allowedBases = [
    path.resolve(process.cwd(), "public"),
    path.resolve(process.cwd(), "storage"),
  ];

  let resolved: string;
  const isWindowsDriveAbs = /^[a-zA-Z]:[\\/]/.test(inputPath);
  const isUncAbs = inputPath.startsWith("\\\\");
  const isPosixInsideCwd = inputPath.startsWith(process.cwd());
  const isPosixSystemAbs =
    process.platform !== "win32" &&
    path.isAbsolute(inputPath) &&
    !inputPath.startsWith("/uploads/") &&
    !inputPath.startsWith("/clips/") &&
    !inputPath.startsWith("/video/");

  if (isWindowsDriveAbs || isUncAbs || isPosixInsideCwd || isPosixSystemAbs) {
    resolved = path.resolve(inputPath);
  } else {
    const cleanPath = inputPath.replace(/^\/+/, "");
    resolved = path.resolve(process.cwd(), "public", cleanPath);
  }

  // 2. Canonical prefix check
  const isWithinAllowed = allowedBases.some(
    (base) => resolved === base || resolved.startsWith(base + path.sep)
  );

  if (!isWithinAllowed) {
    return { valid: false, error: "Invalid Path: Path outside allowed directory bounds" };
  }

  if (!fs.existsSync(resolved)) {
    return { valid: false, error: "Invalid Path: Input file does not exist" };
  }

  return { valid: true, resolvedPath: resolved };
}

/**
 * Checks whether ffmpeg is installed and callable on the host environment.
 */
export async function checkFfmpegAvailable(): Promise<boolean> {
  try {
    const { stdout, stderr } = await execFileAsync("ffmpeg", ["-version"]);
    return Boolean(stdout || stderr);
  } catch {
    return false;
  }
}

/**
 * Probes actual width, height, duration, and audio presence via ffprobe.
 */
export async function probeVideoMetadata(resolvedPath: string): Promise<VideoMetadata> {
  const { stdout } = await execFileAsync("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "stream=codec_type,width,height",
    "-show_entries",
    "format=duration",
    "-of",
    "json",
    resolvedPath,
  ]);

  const parsed = JSON.parse(stdout || "{}");
  const streams: Array<{ codec_type?: string; width?: number; height?: number }> =
    Array.isArray(parsed.streams) ? parsed.streams : [];

  const videoStream = streams.find((s) => s.codec_type === "video");
  const hasAudio = streams.some((s) => s.codec_type === "audio");
  const duration = parseFloat(parsed.format?.duration);

  return {
    width: Number(videoStream?.width) > 0 ? Number(videoStream?.width) : 1920,
    height: Number(videoStream?.height) > 0 ? Number(videoStream?.height) : 1080,
    duration: Number.isFinite(duration) && duration > 0 ? duration : 0,
    hasAudio,
  };
}

/**
 * Detects audio volume peaks across a VOD to highlight loud reactions.
 * Zero fake fallback peaks: returns empty array if video is absent or contains no audio.
 */
export async function detectAudioVolumePeaks(videoPath: string): Promise<AudioPeak[]> {
  try {
    const validation = validateAndResolveInputPath(videoPath);
    if (!validation.valid || !validation.resolvedPath || !fs.existsSync(validation.resolvedPath)) {
      return [];
    }
    const resolvedPath = validation.resolvedPath;
    const meta = await probeVideoMetadata(resolvedPath);
    if (!meta.hasAudio) {
      return [];
    }

    const duration = meta.duration || 600;

    const { stderr } = await execFileAsync(
      "ffmpeg",
      [
        "-nostdin",
        "-protocol_whitelist",
        "file,crypto",
        "-i",
        resolvedPath,
        "-af",
        "silencedetect=noise=-28dB:d=0.4",
        "-f",
        "null",
        "-",
      ],
      { timeout: 15000 }
    );

    const peaks: AudioPeak[] = [];
    const endMatches = Array.from(stderr.matchAll(/silence_end:\s*([\d.]+)/g));

    for (const match of endMatches) {
      const timestamp = Math.round(parseFloat(match[1]) * 10) / 10;
      if (timestamp > 0 && timestamp < duration) {
        peaks.push({
          timestamp,
          volumeDb: -10.0,
          label: `Audio Peak (${timestamp}s)`,
        });
      }
    }

    return peaks;
  } catch (err) {
    console.warn("[ffmpegClipper] Audio peak detection warning:", err);
    return [];
  }
}

/**
 * Detects visual scene changes using FFmpeg's scene filter.
 */
async function detectSceneChangeTimestamps(resolvedPath: string): Promise<number[]> {
  try {
    const { stderr } = await execFileAsync(
      "ffmpeg",
      [
        "-nostdin",
        "-protocol_whitelist",
        "file,crypto",
        "-i",
        resolvedPath,
        "-vf",
        "select='gt(scene,0.25)',showinfo",
        "-f",
        "null",
        "-",
      ],
      { timeout: 20000 }
    );

    const timestamps: number[] = [];
    const matches = Array.from(stderr.matchAll(/pts_time:([\d.]+)/g));
    for (const m of matches) {
      const t = parseFloat(m[1]);
      if (Number.isFinite(t) && t >= 0) {
        timestamps.push(Math.round(t * 10) / 10);
      }
    }
    return timestamps;
  } catch {
    return [];
  }
}

/**
 * Detects ranked highlight candidates from a local VOD using real FFmpeg
 * silencedetect / audio-energy and scene-change scoring, even without GEMINI_API_KEY.
 */
export async function detectLocalVodHighlights(vodPath: string): Promise<HighlightCandidate[]> {
  const validation = validateAndResolveInputPath(vodPath);
  if (!validation.valid || !validation.resolvedPath) {
    throw new Error(validation.error || "Invalid Path: Security traversal detected");
  }
  const resolvedPath = validation.resolvedPath;
  if (!fs.existsSync(resolvedPath)) {
    throw new Error(`Input video file not found at: ${resolvedPath}`);
  }

  const meta = await probeVideoMetadata(resolvedPath);
  const totalDuration = meta.duration > 0 ? meta.duration : 30;
  const vodId = path.basename(resolvedPath, path.extname(resolvedPath));

  const [audioPeaks, sceneTimes] = await Promise.all([
    detectAudioVolumePeaks(resolvedPath),
    detectSceneChangeTimestamps(resolvedPath),
  ]);

  // Short VODs (e.g. <= 15s) produce a single full-span highlight candidate
  if (totalDuration <= 15) {
    const endSec = Math.max(1, Math.round(totalDuration * 10) / 10);
    const signalSummary = [
      audioPeaks.length > 0 ? `${audioPeaks.length} audio energy transitions` : null,
      sceneTimes.length > 0 ? `${sceneTimes.length} scene cuts` : null,
    ]
      .filter(Boolean)
      .join(" and ");

    const scorecard = score3ActVirality(
      {
        startTime: 0,
        endTime: endSec,
        duration: endSec,
        text: `Highlight clip from ${vodId}! ${signalSummary || "Opening sequence"}!`,
        rawScore: 75 + Math.min(20, audioPeaks.length * 5 + sceneTimes.length * 5),
      },
      audioPeaks
    );

    return [
      {
        id: `local-${vodId}-0`,
        vodId,
        title: `Opening Highlight (${endSec}s)`,
        startSec: 0,
        endSec,
        hypeScore: scorecard.compositeScore,
        peakChatVelocity: audioPeaks.length * 4 + sceneTimes.length * 2,
        suggestedFacecam: "top-right",
        reason: signalSummary
          ? `Detected ${signalSummary} via local FFmpeg signal analysis.`
          : `Full ${endSec}s clip window extracted from local VOD.`,
      },
    ];
  }

  // Build candidate windows around audio peaks and scene changes
  const clipSpan = Math.min(30, Math.max(12, Math.floor(totalDuration / 3)));
  const anchors = new Set<number>();

  for (const peak of audioPeaks) {
    anchors.add(Math.max(0, Math.floor(peak.timestamp - 3)));
  }
  for (const st of sceneTimes) {
    anchors.add(Math.max(0, Math.floor(st - 2)));
  }
  if (anchors.size === 0) {
    // Evenly spaced windows across the VOD when audio/scene is uniform
    const step = Math.max(clipSpan, Math.floor(totalDuration / 3));
    for (let t = 0; t + 5 < totalDuration; t += step) {
      anchors.add(t);
    }
  }

  const rawCandidates: Array<{
    startSec: number;
    endSec: number;
    audioHits: number;
    sceneHits: number;
    score: number;
    reason: string;
  }> = [];

  for (const anchor of Array.from(anchors).sort((a, b) => a - b)) {
    const startSec = Math.max(0, Math.min(anchor, Math.max(0, totalDuration - 8)));
    const endSec = Math.min(totalDuration, startSec + clipSpan);
    const dur = Math.max(1, endSec - startSec);

    const audioHits = audioPeaks.filter(
      (p) => p.timestamp >= startSec && p.timestamp <= endSec
    ).length;
    const sceneHits = sceneTimes.filter(
      (t) => t >= startSec && t <= endSec
    ).length;

    const signalText =
      audioHits > 0 && sceneHits > 0
        ? `High audio energy (${audioHits} spikes) and ${sceneHits} rapid scene cuts!`
        : audioHits > 0
        ? `Strong audio energy spike (${audioHits} transitions) detected!`
        : sceneHits > 0
        ? `Dynamic visual pacing with ${sceneHits} scene transitions.`
        : `Consistent segment pacing across ${Math.round(dur)}s window.`;

    const scorecard = score3ActVirality(
      {
        startTime: startSec,
        endTime: endSec,
        duration: dur,
        text: signalText,
        rawScore: Math.min(100, 55 + audioHits * 12 + sceneHits * 8),
      },
      audioPeaks
    );

    const combinedScore = Math.min(
      100,
      Math.max(10, Math.round(scorecard.compositeScore * 0.65 + Math.min(35, audioHits * 10 + sceneHits * 6)))
    );

    rawCandidates.push({
      startSec: Math.round(startSec * 10) / 10,
      endSec: Math.round(endSec * 10) / 10,
      audioHits,
      sceneHits,
      score: combinedScore,
      reason: signalText,
    });
  }

  // Deduplicate overlapping windows using Temporal IoU
  rawCandidates.sort((a, b) => b.score - a.score);
  const selected: typeof rawCandidates = [];
  for (const cand of rawCandidates) {
    const overlaps = selected.some(
      (chosen) =>
        calculateIoU(
          { start: cand.startSec, end: cand.endSec },
          { start: chosen.startSec, end: chosen.endSec }
        ) >= 0.45
    );
    if (!overlaps) {
      selected.push(cand);
    }
    if (selected.length >= 6) break;
  }

  return selected.map((c, idx) => ({
    id: `local-${vodId}-${idx}`,
    vodId,
    title:
      c.audioHits > 0
        ? `Audio Peak Moment #${idx + 1}`
        : c.sceneHits > 0
        ? `Action Scene #${idx + 1}`
        : `Stream Segment #${idx + 1}`,
    startSec: c.startSec,
    endSec: c.endSec,
    hypeScore: c.score,
    peakChatVelocity: c.audioHits * 5 + c.sceneHits * 3,
    suggestedFacecam: "top-right",
    reason: c.reason,
  }));
}

/**
 * Builds temporary ASS subtitle file when captions are requested without a pre-built ASS path.
 */
function buildTempAssFile(
  clipsDir: string,
  safeClipId: string,
  durationSec: number,
  captions: boolean | CaptionOptions,
  videoWidth: number,
  videoHeight: number
): string {
  const opts: CaptionOptions = typeof captions === "object" ? captions : {};
  const presetId: SubtitlePresetId = opts.presetId || "kinetic-bold-punch";

  let tokens: SubtitleToken[] = Array.isArray(opts.tokens) ? opts.tokens : [];
  if (tokens.length === 0) {
    const text = (opts.text || "Streamly Highlight Clip").trim();
    const words = text.split(/\s+/).filter(Boolean);
    const totalMs = Math.max(1000, Math.round(durationSec * 1000));
    const stepMs = Math.max(180, Math.floor(totalMs / Math.max(1, words.length)));
    tokens = words.map((w, idx) => ({
      text: w,
      startMs: idx * stepMs,
      endMs: Math.min(totalMs, (idx + 1) * stepMs),
      confidence: 0.95,
    }));
  }

  const assContent = generateAssScript(tokens, presetId, videoWidth, videoHeight);
  const assPath = path.resolve(clipsDir, `${safeClipId}_${Date.now()}.ass`);
  fs.writeFileSync(assPath, assContent, "utf8");
  return assPath;
}

/**
 * Production Video Slicing Engine
 * Executes hardware-aware FFmpeg clipping with strict path validation,
 * ffprobe dimension probing, concurrency bounds, and thread clamping (-threads 2).
 */
export async function cutVideoClip(options: ClipOptions): Promise<ClipResult> {
  const {
    vodPath,
    startTime = 0,
    duration = 30,
    clipId,
    vertical = false,
    layoutMode = "fill",
    facecamPosition = "top-right",
    centroidX = 0.5,
    subtitleAssPath,
    captions,
    signal,
  } = options;

  // 1. Strict Path Traversal Validation
  const pathValidation = validateAndResolveInputPath(vodPath);
  if (!pathValidation.valid || !pathValidation.resolvedPath) {
    throw new Error(pathValidation.error || "Invalid Path: Security traversal detected");
  }
  const inputPath = pathValidation.resolvedPath;

  // 2. Fail-safe check: does input video exist?
  if (!fs.existsSync(inputPath)) {
    throw new Error(`Input video file not found at: ${inputPath}`);
  }

  // 3. Clamp duration to [1, 60] seconds and startTime >= 0
  const clampedDuration = Math.min(60, Math.max(1, Number(duration) || 30));
  const clampedStartTime = Math.max(0, Number(startTime) || 0);

  const clipsDir = path.resolve(process.cwd(), "public", "clips");
  if (!fs.existsSync(clipsDir)) {
    fs.mkdirSync(clipsDir, { recursive: true });
  }

  // Probe actual input dimensions, duration, and audio track via ffprobe
  let probed: VideoMetadata = {
    width: 1920,
    height: 1080,
    duration: 0,
    hasAudio: false,
  };
  try {
    probed = await probeVideoMetadata(inputPath);
  } catch (probeErr) {
    console.warn("[ffmpegClipper] ffprobe skipped:", probeErr);
  }

  let effectiveStartTime = clampedStartTime;
  let effectiveDuration = clampedDuration;
  if (probed.duration > 0) {
    if (effectiveStartTime >= probed.duration) {
      effectiveStartTime = effectiveStartTime % Math.max(1, probed.duration - 1);
    }
    effectiveDuration = Math.min(
      clampedDuration,
      Math.max(1, probed.duration - effectiveStartTime)
    );
  }

  const outWidth = vertical ? 1080 : probed.width;
  const outHeight = vertical ? 1920 : probed.height;

  const safeClipId = (clipId || `clip_${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, "_");
  const filename = `${safeClipId}${vertical ? "_vertical" : ""}.mp4`;
  const outputPath = path.resolve(clipsDir, filename);
  const relativeClipUrl = `/clips/${filename}`;

  // Return existing clip if already cut and non-empty
  if (fs.existsSync(outputPath)) {
    const stat = fs.statSync(outputPath);
    if (stat.size > 1024) {
      return {
        clipUrl: relativeClipUrl,
        status: "CACHED",
        duration: effectiveDuration,
        isVertical: vertical,
        layoutMode,
        facecamPosition,
        width: outWidth,
        height: outHeight,
        outputPath,
        message: "Loaded existing processed highlight clip",
      };
    }
  }

  let generatedAssPath: string | null = null;
  let activeAssPath: string | null = null;

  if (subtitleAssPath && fs.existsSync(subtitleAssPath)) {
    const subValidation = validateAndResolveInputPath(subtitleAssPath);
    if (subValidation.valid && subValidation.resolvedPath) {
      activeAssPath = subValidation.resolvedPath;
    }
  } else if (captions) {
    generatedAssPath = buildTempAssFile(
      clipsDir,
      safeClipId,
      effectiveDuration,
      captions,
      outWidth,
      outHeight
    );
    activeAssPath = generatedAssPath;
  }

  // Build FFmpeg command arguments with security flags
  const args = [
    "-nostdin",
    "-protocol_whitelist",
    "file,crypto",
    "-y",
    "-ss",
    String(effectiveStartTime.toFixed(2)),
    "-t",
    String(effectiveDuration.toFixed(2)),
    "-i",
    inputPath,
  ];

  if (vertical) {
    let filterGraph = generateLayoutFilterGraph({
      mode: layoutMode,
      inputWidth: probed.width,
      inputHeight: probed.height,
      facecamPosition,
      centroidX,
      vfrNormalize: true,
    });

    if (activeAssPath) {
      const sanitizedAss = activeAssPath.replace(/\\/g, "/").replace(/:/g, "\\:");
      filterGraph = filterGraph.replace(/\[outv\]$/, `[pre_sub];[pre_sub]ass='${sanitizedAss}'[outv]`);
    }

    args.push("-filter_complex", filterGraph, "-map", "[outv]");
    if (probed.hasAudio) {
      args.push("-map", "0:a?");
    }
  } else if (activeAssPath) {
    const sanitizedAss = activeAssPath.replace(/\\/g, "/").replace(/:/g, "\\:");
    args.push("-vf", `ass='${sanitizedAss}'`);
  }

  args.push("-c:v", "libx264");
  args.push("-preset", "veryfast");
  args.push("-pix_fmt", "yuv420p");
  args.push("-threads", "2");

  if (probed.hasAudio) {
    args.push("-c:a", "aac", "-af", "aresample=async=1000");
  }

  if (!vertical) {
    args.push("-avoid_negative_ts", "make_zero");
  }

  args.push(outputPath);

  try {
    await workerPool.spawnFFmpeg(args, {
      signal,
      timeoutMs: 25000,
    });

    if (fs.existsSync(outputPath) && fs.statSync(outputPath).size > 1024) {
      return {
        clipUrl: relativeClipUrl,
        status: "SUCCESS",
        duration: effectiveDuration,
        isVertical: vertical,
        layoutMode,
        facecamPosition,
        width: outWidth,
        height: outHeight,
        outputPath,
        message: `Successfully cut ${vertical ? "9:16 vertical " : "16:9 horizontal "}highlight clip via FFmpeg`,
      };
    }

    throw new Error("Output clip file was not generated or empty.");
  } catch (err: any) {
    if (err instanceof QueueSaturatedError) {
      throw err;
    }
    console.error("[ffmpegClipper] FFmpeg execution error:", err?.message || err);
    throw new Error(`FFmpeg execution failed: ${err?.message || "Internal encoding error"}`);
  } finally {
    if (generatedAssPath && fs.existsSync(generatedAssPath)) {
      try {
        fs.unlinkSync(generatedAssPath);
      } catch {
        // ignore temp cleanup errors
      }
    }
  }
}
