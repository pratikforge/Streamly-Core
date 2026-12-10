import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getStudioProfileByToken } from "@/lib/creatorProfiles";
import {
  executeYouTubeDirectPublish,
  isPlatformConnectedForSession,
  listPublishedClips,
  sharedSocialPublisher,
} from "@/lib/socialConnectionStore";

const YouTubePublishSchema = z.object({
  clipId: z.string().trim().min(1, "clipId is required"),
  videoUrl: z.string().trim().min(1, "videoUrl is required"),
  title: z.string().trim().min(1).max(100).default("Stream Highlight"),
  caption: z.string().max(5000).optional().default(""),
  tags: z.array(z.string().trim().min(1).max(40)).max(15).optional(),
  privacyStatus: z.enum(["public", "unlisted", "private"]).default("public"),
  isShort: z.boolean().default(true),
  creatorSlug: z.string().trim().optional(),
});

function extractBearerToken(request: NextRequest): string | null {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  return token || null;
}

export async function GET(request: NextRequest) {
  const token = extractBearerToken(request);
  if (!token) {
    return NextResponse.json(
      { error: "Unauthorized: Missing or invalid authentication bearer token." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const querySlug = searchParams.get("creatorSlug")?.trim().toLowerCase();
  const profile = getStudioProfileByToken(token);
  const creatorSlug = querySlug || profile?.slug;

  return NextResponse.json({
    success: true,
    creatorSlug: creatorSlug || null,
    publishes: listPublishedClips(creatorSlug, "youtube"),
  });
}

export async function POST(request: NextRequest) {
  const token = extractBearerToken(request);
  if (!token) {
    return NextResponse.json(
      { error: "Unauthorized: Missing or invalid authentication bearer token." },
      { status: 401 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = YouTubePublishSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: `Validation failed: ${parsed.error.errors[0]?.message || "Invalid payload"}`,
      },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const conn = isPlatformConnectedForSession("youtube", token, input.creatorSlug);
  if (!conn.connected) {
    return NextResponse.json(
      {
        type: "https://streamly.live/errors/unconfigured-social-platform",
        title: "Social Platform OAuth Unconfigured",
        status: 422,
        error:
          "Platform account for 'youtube' is not connected. Configure OAuth credentials in Settings before publishing.",
        detail:
          "Platform account for 'youtube' is not connected. Configure OAuth credentials in Settings before publishing.",
        code: "ERR_AUTH_MISSING_CREDENTIALS",
        platform: "youtube",
        remediation:
          "Open Connections or Settings and link your YouTube channel before initiating publishing.",
      },
      {
        status: 422,
        headers: { "Content-Type": "application/problem+json" },
      }
    );
  }

  const effectiveSlug = conn.creatorSlug || input.creatorSlug?.trim().toLowerCase() || "creator";
  const quotaKey = `yt_${effectiveSlug}`;
  if (!sharedSocialPublisher.canUploadToYouTube(quotaKey)) {
    return NextResponse.json(
      {
        error: "Daily YouTube quota limit reached (9,600/10,000 units). Redirect to manual Studio upload.",
        code: "QUOTA_EXCEEDED",
      },
      { status: 429 }
    );
  }

  const result = await executeYouTubeDirectPublish({
    clipId: input.clipId,
    videoUrl: input.videoUrl,
    title: input.title,
    caption: input.caption,
    tags: input.tags,
    privacyStatus: input.privacyStatus,
    isShort: input.isShort,
    creatorSlug: effectiveSlug,
    channelHandle: conn.accountIdentifier,
    studioUrl: conn.studioUrl,
  });

  return NextResponse.json({
    success: true,
    platform: "youtube",
    clipId: input.clipId,
    videoId: result.videoId,
    shortsUrl: result.shortsUrl,
    watchUrl: result.watchUrl,
    studioUrl: result.studioUrl,
    channelHandle: result.channelHandle,
    privacyStatus: input.privacyStatus,
    deliveryMode: result.deliveryMode,
    quota: result.quota,
    publishedAt: result.publishedAt,
  });
}
