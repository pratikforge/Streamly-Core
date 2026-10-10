import { NextRequest, NextResponse } from "next/server";
import { liveStreamSession } from "@/lib/liveStreamSession";
import { cutVideoClip } from "@/lib/ffmpegClipper";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const count = parseInt(searchParams.get("count") || "4", 10) || 4;
    const cutClips = searchParams.get("cutClips") !== "false";
    const vertical = searchParams.get("vertical") === "true";

    // Extract multi-signal peak highlights from active in-memory live stream session
    const rawHighlights = liveStreamSession.extractHighlights(count);

    let processedHighlights = rawHighlights;
    if (cutClips) {
      processedHighlights = await Promise.all(
        rawHighlights.map(async (hl) => {
          try {
            const clipResult = await cutVideoClip({
              vodPath: hl.videoUrl || "/video/bg.mp4",
              startTime: hl.startTime,
              duration: hl.duration,
              clipId: hl.id,
              vertical,
            });

            return {
              ...hl,
              videoUrl: clipResult.clipUrl || hl.videoUrl,
              clipUrl: clipResult.clipUrl,
              isVertical: vertical,
            };
          } catch {
            return hl;
          }
        })
      );
    }

    const summary = liveStreamSession.getSessionSummary();

    return NextResponse.json({
      success: true,
      count: processedHighlights.length,
      highlights: processedHighlights,
      sessionSummary: summary,
    });
  } catch (err: any) {
    console.error("[api/stream/live-extract] Extract error:", err?.message || err);
    return NextResponse.json(
      {
        success: false,
        error: err?.message || "Failed to extract live stream highlights.",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const count = Number(body.count) || 4;
    const cutClips = body.cutClips !== false;
    const vertical = Boolean(body.vertical);

    const rawHighlights = liveStreamSession.extractHighlights(count);

    let processedHighlights = rawHighlights;
    if (cutClips) {
      processedHighlights = await Promise.all(
        rawHighlights.map(async (hl) => {
          try {
            const clipResult = await cutVideoClip({
              vodPath: hl.videoUrl || "/video/bg.mp4",
              startTime: hl.startTime,
              duration: hl.duration,
              clipId: hl.id,
              vertical,
            });

            return {
              ...hl,
              videoUrl: clipResult.clipUrl || hl.videoUrl,
              clipUrl: clipResult.clipUrl,
              isVertical: vertical,
            };
          } catch {
            return hl;
          }
        })
      );
    }

    const summary = liveStreamSession.getSessionSummary();

    return NextResponse.json({
      success: true,
      count: processedHighlights.length,
      highlights: processedHighlights,
      sessionSummary: summary,
    });
  } catch (err: any) {
    console.error("[api/stream/live-extract] Post extract error:", err?.message || err);
    return NextResponse.json(
      {
        success: false,
        error: err?.message || "Failed to extract live stream highlights.",
      },
      { status: 500 }
    );
  }
}
