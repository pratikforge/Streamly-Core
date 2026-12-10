import { NextRequest, NextResponse } from "next/server";
import { cutVideoClip, checkFfmpegAvailable, validateAndResolveInputPath } from "@/lib/ffmpegClipper";
import { videoSlicingRateLimiter, getClientIp } from "@/lib/rateLimiter";
import { QueueSaturatedError } from "@/lib/workerPool";

export async function GET() {
  const ffmpegAvailable = await checkFfmpegAvailable();
  return NextResponse.json({
    status: "OK",
    ffmpegAvailable,
  });
}

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);

  // 1. Rate Limiting: 30 requests/minute
  const rateLimitResult = videoSlicingRateLimiter.consume(clientIp);
  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      {
        type: "https://streamly.live/errors/rate-limit-exceeded",
        title: "Rate Limit Exceeded",
        status: 429,
        error: "Rate limit exceeded. Too many highlight cut requests.",
        detail: "Too many highlight cut requests. Please throttle your exports.",
        code: "ERR_RATE_LIMIT_EXCEEDED",
        retryAfter: rateLimitResult.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          "Content-Type": "application/problem+json",
          "Retry-After": String(rateLimitResult.retryAfterSeconds || 2),
        },
      }
    );
  }

  try {
    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        {
          type: "https://streamly.live/errors/invalid-json-body",
          title: "Invalid Request Payload",
          status: 400,
          error: "Invalid JSON body",
          detail: "The request body could not be parsed as valid JSON.",
          code: "ERR_INVALID_JSON_BODY",
        },
        {
          status: 400,
          headers: { "Content-Type": "application/problem+json" },
        }
      );
    }

    const {
      vodPath,
      startTime = 0,
      duration = 30,
      clipId,
      vertical = false,
      layoutMode = "fill",
      facecamPosition = "top-right",
      centroidX = 0.5,
      captions,
    } = body;

    // 2. Strict Path Traversal Validation
    if (vodPath) {
      const pathValidation = validateAndResolveInputPath(vodPath);
      if (!pathValidation.valid) {
        return NextResponse.json(
          {
            type: "https://streamly.live/errors/invalid-path",
            title: "Security Violation: Invalid Path",
            status: 400,
            error: pathValidation.error || "Invalid Path: Security traversal detected",
            detail: pathValidation.error || "Invalid Path: Security traversal detected",
            code: "ERR_INVALID_PATH",
          },
          {
            status: 400,
            headers: { "Content-Type": "application/problem+json" },
          }
        );
      }
    }

    // 3. Execute cut through concurrency-clamped worker pool with AbortSignal
    const result = await cutVideoClip({
      vodPath,
      startTime: Number(startTime) || 0,
      duration: Math.min(60, Math.max(1, Number(duration) || 30)),
      clipId: clipId || `clip_${Date.now()}`,
      vertical: Boolean(vertical),
      layoutMode,
      facecamPosition,
      centroidX,
      captions,
      signal: req.signal,
    });

    return NextResponse.json({
      clipUrl: result.clipUrl,
      status: result.status,
      duration: result.duration,
      isVertical: result.isVertical,
      layoutMode: result.layoutMode,
      facecamPosition: result.facecamPosition,
      width: result.isVertical ? 1080 : result.width,
      height: result.isVertical ? 1920 : result.height,
      message: result.message,
    });
  } catch (err: any) {
    // 4. Handle worker pool saturation (HTTP 503)
    if (err instanceof QueueSaturatedError) {
      return NextResponse.json(
        {
          type: "https://streamly.live/errors/worker-pool-saturated",
          title: "Worker Pool Saturated",
          status: 503,
          error: err.message,
          detail: err.message,
          code: err.code,
        },
        {
          status: 503,
          headers: {
            "Content-Type": "application/problem+json",
            "Retry-After": String(err.retryAfter || 5),
          },
        }
      );
    }

    // Handle invalid path error thrown by cutVideoClip
    if (err?.message?.startsWith("Invalid Path")) {
      return NextResponse.json(
        {
          type: "https://streamly.live/errors/invalid-path",
          title: "Invalid Video Path",
          status: 400,
          error: err.message,
          detail: err.message,
          code: "ERR_INVALID_PATH",
        },
        {
          status: 400,
          headers: { "Content-Type": "application/problem+json" },
        }
      );
    }

    console.error("[api/highlights/cut] Unhandled exception:", err?.message || err);
    // Explicit RFC 7807 Error Response - Zero fake /video/bg.mp4 fallback returns
    return NextResponse.json(
      {
        type: "https://streamly.live/errors/ffmpeg-execution-failed",
        title: "Video Slicing Execution Failed",
        status: 500,
        error: err?.message || "FFmpeg encountered an unhandled error during video encoding.",
        detail: err?.message || "FFmpeg encountered an unhandled error during video encoding.",
        code: "ERR_FFMPEG_EXECUTION_FAILED",
        remediation: "Verify that the input video file exists, contains valid video tracks, and that FFmpeg has write permissions to storage/vods/.",
      },
      {
        status: 500,
        headers: { "Content-Type": "application/problem+json" },
      }
    );
  }
}
