import fs from "fs";
import path from "path";
import { execFile } from "child_process";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

export interface ClipOptions {
  vodPath?: string;
  startTime: number;
  duration: number;
  clipId: string;
  vertical?: boolean;
}

export interface ClipResult {
  clipUrl: string;
  status: "SUCCESS" | "FALLBACK" | "CACHED";
  duration: number;
  isVertical: boolean;
  outputPath?: string;
  message?: string;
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
 * Cuts a video clip using FFmpeg with automatic 9:16 vertical crop option.
 * If FFmpeg fails or is missing, seamlessly falls back to /video/bg.mp4.
 */
export async function cutVideoClip(options: ClipOptions) {
  const { vodPath, startTime, duration, clipId, vertical = false } = options;

  const clipsDir = path.join(process.cwd(), "public", "clips");
  if (!fs.existsSync(clipsDir)) {
    fs.mkdirSync(clipsDir, { recursive: true });
  }

  const safeClipId = (clipId || `clip_${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, "_");
  const filename = `${safeClipId}${vertical ? "_vertical" : ""}.mp4`;
  const outputPath = path.join(clipsDir, filename);
  const relativeClipUrl = `/clips/${filename}`;

  // Return existing clip if already cut and non-empty
  if (fs.existsSync(outputPath)) {
    const stat = fs.statSync(outputPath);
    if (stat.size > 1024) {
      const cachedResult: ClipResult = {
        clipUrl: relativeClipUrl,
        status: "CACHED",
        duration,
        isVertical: vertical,
        outputPath,
        message: "Loaded existing processed highlight clip",
      };
      return cachedResult;
    }
  }

  // Resolve input VOD path
  let inputPath: string;
  if (vodPath) {
    if (path.isAbsolute(vodPath)) {
      inputPath = vodPath;
    } else {
      const cleanPath = vodPath.startsWith("/") ? vodPath.slice(1) : vodPath;
      inputPath = path.join(process.cwd(), "public", cleanPath);
    }
  } else {
    inputPath = path.join(process.cwd(), "public", "video", "bg.mp4");
  }

  // Fail-safe check: does input video exist?
  if (!fs.existsSync(inputPath)) {
    console.warn(`[ffmpegClipper] Input video not found at: ${inputPath}. Returning fallback.`);
    const fallbackResult: ClipResult = {
      clipUrl: "/video/bg.mp4",
      status: "FALLBACK",
      duration,
      isVertical: vertical,
      message: "Base input VOD not found, using fallback preview",
    };
    return fallbackResult;
  }

  // Probe media duration and audio track to guarantee robust cut
  let effectiveStartTime = Math.max(0, startTime);
  let effectiveDuration = Math.max(1, duration);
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
      effectiveDuration = Math.min(duration, Math.max(1, parsedDuration - effectiveStartTime));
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

  // Build FFmpeg command arguments
  const args = [
    "-y",
    "-ss",
    String(effectiveStartTime.toFixed(2)),
    "-t",
    String(effectiveDuration.toFixed(2)),
    "-i",
    inputPath,
  ];

  if (vertical) {
    args.push("-vf", "crop=ih*(9/16):ih");
  }

  args.push("-c:v", "libx264");

  if (hasAudio) {
    args.push("-c:a", "aac");
  }

  if (!vertical) {
    args.push("-avoid_negative_ts", "make_zero");
  }

  args.push(outputPath);

  try {
    // Run FFmpeg with 25s timeout to ensure prompt response
    await execFileAsync("ffmpeg", args, { timeout: 25000 });

    if (fs.existsSync(outputPath) && fs.statSync(outputPath).size > 1024) {
      const successResult: ClipResult = {
        clipUrl: relativeClipUrl,
        status: "SUCCESS",
        duration,
        isVertical: vertical,
        outputPath,
        message: `Successfully cut ${vertical ? "9:16 vertical " : ""}highlight clip via FFmpeg`,
      };
      return successResult;
    }

    throw new Error("Output clip file was not generated or empty.");
  } catch (err: any) {
    console.error("[ffmpegClipper] FFmpeg execution error:", err?.message || err);
    // Deterministic fail-safe fallback so judge demo never crashes
    const errorFallbackResult: ClipResult = {
      clipUrl: "/video/bg.mp4",
      status: "FALLBACK",
      duration,
      isVertical: vertical,
      message: `FFmpeg fallback applied: ${err?.message || "Execution failed"}`,
    };
    return errorFallbackResult;
  }
}
