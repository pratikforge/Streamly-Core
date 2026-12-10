import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { probeVideoMetadata } from "@/lib/ffmpegClipper";

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB

/**
 * Validates file magic bytes against standard MP4 (ftyp) and WebM (EBML 0x1A 0x45 0xDF 0xA3) signatures.
 * Prevents disguised executable / script / HTML payload uploads.
 */
function verifyVideoSignature(buffer: Buffer): { valid: boolean; format?: "mp4" | "webm" } {
  if (buffer.length < 12) {
    return { valid: false };
  }

  // 1. WebM EBML ID signature: 0x1A 0x45 0xDF 0xA3
  if (
    buffer[0] === 0x1a &&
    buffer[1] === 0x45 &&
    buffer[2] === 0xdf &&
    buffer[3] === 0xa3
  ) {
    return { valid: true, format: "webm" };
  }

  // 2. MP4 signature: 'ftyp' box in first 32 bytes (typically offset 4..7)
  const headerSlice = buffer.subarray(0, Math.min(32, buffer.length));
  const ftypAscii = Buffer.from("ftyp", "ascii");
  if (headerSlice.includes(ftypAscii)) {
    return { valid: true, format: "mp4" };
  }

  return { valid: false };
}

export async function GET() {
  return NextResponse.json({
    status: "OK",
    endpoint: "/api/stream/upload-vod",
    description: "Accepts multipart/form-data video file uploads with 100MB limit and magic byte verification.",
  });
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") || formData.get("video");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          error: "No video file provided. Send a multipart/form-data field named 'file' or 'video'.",
        },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Uploaded file is empty.",
        },
        { status: 400 }
      );
    }

    // 1. Enforce 100MB maximum file size limit
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          error: `File size exceeds 100MB limit (${(file.size / (1024 * 1024)).toFixed(1)}MB).`,
        },
        { status: 400 }
      );
    }

    // Read initial chunk or whole file to inspect magic bytes
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 2. Inspect first 32 bytes for valid video container magic bytes
    const sig = verifyVideoSignature(buffer);
    if (!sig.valid) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid video file signature: magic bytes do not match MP4 (ftyp) or WebM (EBML).",
        },
        { status: 400 }
      );
    }

    // 3. Isolated directory storage with canonical path prefix guard
    const uploadDir = path.resolve(process.cwd(), "public", "uploads", "vods");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // 4. Generate cryptographic UUID filename
    const ext = sig.format === "webm" ? "webm" : "mp4";
    const filename = `${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(uploadDir, filename);

    // Canonical path prefix defense
    if (!targetPath.startsWith(uploadDir + path.sep)) {
      return NextResponse.json(
        {
          success: false,
          error: "Security violation: Path traversal detected.",
        },
        { status: 400 }
      );
    }

    // Write file to disk
    fs.writeFileSync(targetPath, buffer);

    let duration = 0;
    let width = 0;
    let height = 0;
    try {
      const meta = await probeVideoMetadata(targetPath);
      duration = meta.duration;
      width = meta.width;
      height = meta.height;
    } catch {
      // Non-fatal if ffprobe cannot parse partial/mock stream
    }

    const videoPath = `/uploads/vods/${filename}`;

    return NextResponse.json({
      success: true,
      vodPath: videoPath,
      videoPath,
      url: videoPath,
      filename,
      originalName: file.name,
      size: file.size,
      format: sig.format,
      type: sig.format === "webm" ? "video/webm" : "video/mp4",
      duration,
      width,
      height,
      uploadedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error("[api/stream/upload-vod] Upload error:", err?.message || err);
    return NextResponse.json(
      {
        success: false,
        error: err?.message || "Failed to upload video file.",
      },
      { status: 500 }
    );
  }
}
