import { describe, it, expect, afterAll } from "vitest";
import fs from "fs";
import path from "path";
import { execFile } from "child_process";
import { promisify } from "util";
import {
  detectLocalVodHighlights,
  cutVideoClip,
  probeVideoMetadata,
  validateAndResolveInputPath,
} from "@/lib/ffmpegClipper";

const execFileAsync = promisify(execFile);

describe("Clip Pipeline End-to-End (Real FFmpeg + FFprobe)", () => {
  const tempFiles: string[] = [];

  afterAll(() => {
    for (const filePath of tempFiles) {
      if (filePath && fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch {
          // ignore cleanup errors
        }
      }
    }
  });

  it("Rejects path traversal attempts in validateAndResolveInputPath", () => {
    const res = validateAndResolveInputPath("../../../../etc/passwd");
    expect(res.valid).toBe(false);
  });

  it("Synthesizes 3s 16:9 MP4, detects local highlights, cuts 1080x1920 split-facecam MP4, and probes output", async () => {
    const uploadDir = path.resolve(process.cwd(), "public", "uploads", "vods");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const testFilename = `test_e2e_${Date.now()}.mp4`;
    const vodAbsPath = path.resolve(uploadDir, testFilename);
    const vodRelPath = `/uploads/vods/${testFilename}`;
    tempFiles.push(vodAbsPath);

    // 1. Synthesize a real 3-second 16:9 (1280x720) test MP4 with audio
    await execFileAsync(
      "ffmpeg",
      [
        "-y",
        "-f",
        "lavfi",
        "-i",
        "testsrc=duration=3:size=1280x720:rate=30",
        "-f",
        "lavfi",
        "-i",
        "sine=frequency=880:duration=3",
        "-c:v",
        "libx264",
        "-preset",
        "ultrafast",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-shortest",
        vodAbsPath,
      ],
      { timeout: 15000 }
    );

    expect(fs.existsSync(vodAbsPath)).toBe(true);

    const inputMeta = await probeVideoMetadata(vodAbsPath);
    expect(inputMeta.width).toBe(1280);
    expect(inputMeta.height).toBe(720);
    expect(inputMeta.hasAudio).toBe(true);

    // 2. Run local FFmpeg highlight detection
    const candidates = await detectLocalVodHighlights(vodRelPath);
    expect(candidates.length).toBeGreaterThanOrEqual(1);
    expect(candidates[0].hypeScore).toBeGreaterThan(0);
    expect(candidates[0].startSec).toBeGreaterThanOrEqual(0);
    expect(candidates[0].endSec).toBeGreaterThan(candidates[0].startSec);

    // 3. Cut a real 1080x1920 split-facecam MP4 via cutVideoClip
    const clipId = `e2e_split_${Date.now()}`;
    const cutResult = await cutVideoClip({
      vodPath: vodRelPath,
      startTime: candidates[0].startSec,
      duration: Math.max(1, Math.min(3, candidates[0].endSec - candidates[0].startSec)),
      clipId,
      vertical: true,
      layoutMode: "split",
      facecamPosition: "top-right",
    });

    if (cutResult.outputPath) {
      tempFiles.push(cutResult.outputPath);
    }

    expect(cutResult.status).toBe("SUCCESS");
    expect(cutResult.isVertical).toBe(true);
    expect(cutResult.layoutMode).toBe("split");
    expect(cutResult.facecamPosition).toBe("top-right");
    expect(cutResult.width).toBe(1080);
    expect(cutResult.height).toBe(1920);
    expect(cutResult.outputPath && fs.existsSync(cutResult.outputPath)).toBe(true);

    // 4. Probe actual output MP4 with ffprobe
    const outMeta = await probeVideoMetadata(cutResult.outputPath!);
    expect(outMeta.width).toBe(1080);
    expect(outMeta.height).toBe(1920);
    expect(outMeta.duration).toBeGreaterThan(0);
  }, 30000);
});
