import { NextRequest, NextResponse } from "next/server";
import { cutVideoClip, checkFfmpegAvailable, validateAndResolveInputPath } from "@/lib/ffmpegClipper";
import { videoSlicingRateLimiter, getClientIp } from "@/lib/rateLimiter";
import { QueueSaturatedError } from "@/lib/workerPool";

export async function GET() {
  const ffmpegAvailable = await checkFfmpegAvailable();
  return NextResponse.json({
    status: "OK",
    ffmpegAvailable,
    defaultVod: "/video/bg.mp4",
  });
}

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);

  // 1. Rate Limiting: 30 requests/minute
  const rateLimitResult = videoSlicingRateLimiter.consume(clientIp);
  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      {
        error: "Rate limit exceeded. Too many highlight cut requests.",
        retryAfter: rateLimitResult.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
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
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const { vodPath, startTime = 0, duration = 30, clipId, vertical = false, layoutMode, centroidX } = body;

    // 2. Strict Path Traversal Validation
    if (vodPath) {
      const pathValidation = validateAndResolveInputPath(vodPath);
      if (!pathValidation.valid) {
        return NextResponse.json(
          { error: pathValidation.error || "Invalid Path: Security traversal detected" },
          { status: 400 }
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
      centroidX,
      signal: req.signal,
    });

    return NextResponse.json(result);
  } catch (err: any) {
    // 4. Handle worker pool saturation (HTTP 503)
    if (err instanceof QueueSaturatedError) {
      return NextResponse.json(
        {
          error: err.message,
          status: 503,
          code: err.code,
        },
        {
          status: 503,
          headers: {
            "Retry-After": String(err.retryAfter || 5),
          },
        }
      );
    }

    // Handle invalid path error thrown by cutVideoClip
    if (err?.message?.startsWith("Invalid Path")) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }

    console.error("[api/highlights/cut] Unhandled exception:", err?.message || err);
    return NextResponse.json(
      {
        clipUrl: "/video/bg.mp4",
        status: "FALLBACK",
        duration: 30,
        isVertical: false,
        message: "Fail-safe fallback activated",
      },
      { status: 200 }
    );
  }
}
