import { NextRequest, NextResponse } from "next/server";
import { parseUniversalChatLog, detectHypeMoments } from "@/lib/highlightDetector";
import { cutVideoClip } from "@/lib/ffmpegClipper";

export async function GET() {
  return NextResponse.json({
    status: "OK",
    endpoint: "/api/stream/ingest-custom-vod",
    description: "Accepts custom videoPath, chatLog, and optional donationLog to extract AI highlights and cut clips.",
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      videoPath,
      chatLog,
      donationLog,
      count = 4,
      cutClips = true,
      vertical = false,
    } = body;

    if (!chatLog && !videoPath) {
      return NextResponse.json(
        {
          success: false,
          error: "Either chatLog or videoPath is required for ingestion.",
        },
        { status: 400 }
      );
    }

    // Parse multi-format chat telemetry (JSON, timestamped text, CSV, ISO dates)
    const events = parseUniversalChatLog(chatLog || "", {
      vodUrl: videoPath || "/video/bg.mp4",
      donationLog: donationLog || "",
    });

    // Run multi-signal peak detection combining chat velocity, tip bursts, and goals
    const rawHighlights = detectHypeMoments(events, Number(count) || 4);

    // If clip cutting is enabled, invoke cutVideoClip for each highlight
    let processedHighlights = rawHighlights;
    if (cutClips) {
      processedHighlights = await Promise.all(
        rawHighlights.map(async (hl) => {
          try {
            const clipResult = await cutVideoClip({
              vodPath: videoPath || events.vodUrl || "/video/bg.mp4",
              startTime: hl.startTime,
              duration: hl.duration,
              clipId: hl.id,
              vertical: Boolean(vertical),
            });

            return {
              ...hl,
              videoUrl: clipResult.clipUrl || hl.videoUrl,
              clipUrl: clipResult.clipUrl,
              isVertical: Boolean(vertical),
            };
          } catch {
            return hl;
          }
        })
      );
    }

    return NextResponse.json({
      success: true,
      count: processedHighlights.length,
      highlights: processedHighlights,
      parsedStats: {
        chatCount: events.chats.length,
        donationCount: events.donations.length,
        duration: events.duration,
      },
    });
  } catch (err: any) {
    console.error("[api/stream/ingest-custom-vod] Ingest error:", err?.message || err);
    return NextResponse.json(
      {
        success: false,
        error: err?.message || "Failed to ingest custom VOD telemetry.",
      },
      { status: 500 }
    );
  }
}
