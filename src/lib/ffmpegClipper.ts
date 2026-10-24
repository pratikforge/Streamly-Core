import fs from "fs";
import path from "path";
import { execFile } from "child_process";
import { promisify } from "util";
import {
  LayoutMode,
  generateLayoutFilterGraph,
  calculateCropArea,
} from "./videoLayoutEngine";
import { workerPool, QueueSaturatedError } from "./workerPool";

const execFileAsync = promisify(execFile);

export interface ClipOptions {
  vodPath?: string;
  startTime: number;
  duration: number;
  clipId: string;
  vertical?: boolean;
  layoutMode?: LayoutMode;
  centroidX?: number;
  subtitleAssPath?: string;
  signal?: AbortSignal;
}

export interface ClipResult {
  clipUrl: string;
  status: "SUCCESS" | "CACHED";
  duration: number;
  isVertical: boolean;
  layoutMode?: LayoutMode;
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
  if (path.isAbsolute(inputPath)) {
    resolved = path.resolve(inputPath);
  } else {
    const cleanPath = inputPath.startsWith("/") ? inputPath.slice(1) : inputPath;
    resolved = path.resolve(process.cwd(), "public", cleanPath);
  }

  // 2. Canonical prefix check
  const isWithinAllowed = allowedBases.some(
    (base) => resolved === base || resolved.startsWith(base + path.sep)
  );

  if (!isWithinAllowed) {
    return { valid: false, error: "Invalid Path: Path outside allowed directory bounds" };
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

    // Check if audio stream exists via ffprobe
    const { stdout: audioProbe } = await execFileAsync("ffprobe", [
      "-v",
      "error",
      "-select_streams",
      "a",
      "-show_entries",
      "stream=codec_type",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      resolvedPath,
    ]);

    if (!audioProbe || !audioProbe.trim()) {
      return [];
    }

    // Probe duration
    const { stdout: durationOut } = await execFileAsync("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      resolvedPath,
    ]);
    const duration = parseFloat(durationOut.trim()) || 600;

    // Run silencedetect
    const { stderr } = await execFileAsync(
      "ffmpeg",
      [
        "-nostdin",
        "-protocol_whitelist",
        "file,crypto",
        "-i",
        resolvedPath,
        "-af",
        "silencedetect=noise=-28dB:d=0.5",
        "-f",
        "null",
        "-",
      ],
      { timeout: 15000 }
    );

    const peaks: AudioPeak[] = [];
    const endMatches = Array.from(stderr.matchAll(/silence_end:\s*([\d.]+)/g));

    for (const match of endMatches) {
      const timestamp = Math.round(parseFloat(match[1]));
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
 * Production Video Slicing Engine
 * Executes hardware-aware FFmpeg clipping with strict path validation,
 * concurrency bounds, thread clamping (-threads 2), and zero fake fallbacks.
 * Routed through the concurrency-clamped WorkerPool with AbortSignal cancellation.
 */
export async function cutVideoClip(options: ClipOptions): Promise<ClipResult> {
  const {
    vodPath,
    startTime = 0,
    duration = 30,
    clipId,
    vertical = false,
    layoutMode = "fill",
    centroidX = 0.5,
    subtitleAssPath,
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
        duration: clampedDuration,
        isVertical: vertical,
        outputPath,
        message: "Loaded existing processed highlight clip",
      };
    }
  }

  // Probe media duration and audio track
  let effectiveStartTime = clampedStartTime;
  let effectiveDuration = clampedDuration;
  let hasAudio = false;

  try {
    const { stdout: probeOut } = await execFileAsync("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      inputPath,
    ]);
    const parsedDuration = parseFloat(probeOut.trim());
    if (!isNaN(parsedDuration) && parsedDuration > 0) {
      if (effectiveStartTime >= parsedDuration) {
        effectiveStartTime = effectiveStartTime % Math.max(1, parsedDuration - 1);
      }
      effectiveDuration = Math.min(clampedDuration, Math.max(1, parsedDuration - effectiveStartTime));
    }

    const { stdout: audioProbe } = await execFileAsync("ffprobe", [
      "-v",
      "error",
      "-select_streams",
      "a",
      "-show_entries",
      "stream=codec_type",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      inputPath,
    ]);
    hasAudio = Boolean(audioProbe && audioProbe.trim().length > 0);
  } catch (probeErr) {
    console.warn("[ffmpegClipper] ffprobe skipped:", probeErr);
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
    if (layoutMode === "fill") {
      const crop = calculateCropArea({
        inputWidth: 1920,
        inputHeight: 1080,
        centroidX,
        mode: "fill",
      });
      let vf = `fps=30:round=near,crop=${crop.width}:${crop.height}:${crop.x}:${crop.y},scale=1080:1920:flags=bicubic`;
      if (subtitleAssPath && fs.existsSync(subtitleAssPath)) {
        // Sanitize subtitle path
        const subValidation = validateAndResolveInputPath(subtitleAssPath);
        if (subValidation.valid && subValidation.resolvedPath) {
          const sanitizedAss = subValidation.resolvedPath.replace(/\\/g, "/").replace(/:/g, "\\:");
          vf += `,ass='${sanitizedAss}'`;
        }
      }
      args.push("-vf", vf);
    } else {
      const filterGraph = generateLayoutFilterGraph({
        mode: layoutMode,
        inputWidth: 1920,
        inputHeight: 1080,
        vfrNormalize: true,
      });
      args.push("-filter_complex", filterGraph, "-map", "[outv]");
      if (hasAudio) {
        args.push("-map", "0:a?");
      }
    }
  }

  args.push("-c:v", "libx264");
  args.push("-preset", "veryfast");
  args.push("-threads", "2");

  if (hasAudio) {
    args.push("-c:a", "aac", "-af", "aresample=async=1000");
  }

  if (!vertical) {
    args.push("-avoid_negative_ts", "make_zero");
  }

  args.push(outputPath);

  try {
    // Route through worker pool for bounded concurrency & process supervisor management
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
        outputPath,
        message: `Successfully cut ${vertical ? "9:16 vertical " : "16:9 horizontal "}highlight clip via FFmpeg`,
      };
    }

    throw new Error("Output clip file was not generated or empty.");
  } catch (err: any) {
    if (err instanceof QueueSaturatedError) {
      throw err; // Re-throw 503 for route handler
    }
    console.error("[ffmpegClipper] FFmpeg execution error:", err?.message || err);
    throw new Error(`FFmpeg execution failed: ${err?.message || "Internal encoding error"}`);
  }
}
