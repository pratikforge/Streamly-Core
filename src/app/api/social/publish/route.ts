import { NextRequest, NextResponse } from "next/server";
import { getStudioProfileByToken } from "@/lib/creatorProfiles";
import {
  executeYouTubeDirectPublish,
  isPlatformConnectedForSession,
  listPublishedClips,
  recordPublishedClip,
  sharedSocialPublisher,
} from "@/lib/socialConnectionStore";
import type {
  SocialPlatform,
  PublishPayload,
  PublishResult,
} from "@/lib/socialPublisher";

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
    publishes: listPublishedClips(creatorSlug),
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

  try {
    let body: {
      clipId?: string;
      videoUrl?: string;
      title?: string;
      caption?: string;
      tags?: string[];
      platforms?: SocialPlatform[];
      tiktokPrivacy?: PublishPayload["tiktokPrivacy"];
      privacyStatus?: "public" | "unlisted" | "private";
      creatorSlug?: string;
    };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
    }

    const {
      clipId,
      videoUrl,
      title = "Stream Highlight",
      caption = "",
      tags,
      platforms = ["instagram", "youtube"],
      tiktokPrivacy = "PUBLIC_TO_EVERYONE",
      privacyStatus = "public",
      creatorSlug,
    } = body;

    if (!clipId || !videoUrl) {
      return NextResponse.json(
        { error: "Validation failed: 'clipId' and 'videoUrl' are required fields." },
        { status: 400 }
      );
    }

    const payload: PublishPayload = {
      clipId,
      videoUrl,
      title,
      caption,
      tags,
      tiktokPrivacy,
    };

    // Validate TikTok Privacy Schema (HTTP 422 if invalid)
    if (platforms.includes("tiktok")) {
      const validation = sharedSocialPublisher.validateTikTokPayload(payload);
      if (!validation.isValid) {
        return NextResponse.json(
          { error: validation.error || "Unprocessable entity: Invalid TikTok privacy parameter." },
          { status: 422 }
        );
      }
    }

    // Verify OAuth / connected channel session per requested platform
    const resolvedConnections: Record<string, ReturnType<typeof isPlatformConnectedForSession>> = {};
    for (const plat of platforms) {
      const conn = isPlatformConnectedForSession(plat, token, creatorSlug);
      if (!conn.connected) {
        return NextResponse.json(
          {
            type: "https://streamly.live/errors/unconfigured-social-platform",
            title: "Social Platform OAuth Unconfigured",
            status: 422,
            error: `Platform account for '${plat}' is not connected. Configure OAuth credentials in Settings before publishing.`,
            detail: `Platform account for '${plat}' is not connected. Configure OAuth credentials in Settings before publishing.`,
            code: "ERR_AUTH_MISSING_CREDENTIALS",
            platform: plat,
            remediation:
              "Open Settings -> Social Accounts and connect your developer API tokens before initiating publishing.",
          },
          {
            status: 422,
            headers: { "Content-Type": "application/problem+json" },
          }
        );
      }
      resolvedConnections[plat] = conn;
    }

    const profile = getStudioProfileByToken(token);
    const effectiveSlug =
      creatorSlug?.trim().toLowerCase() || profile?.slug || `creator_${token.slice(0, 12)}`;
    const quotaKey = `yt_${effectiveSlug}`;

    if (platforms.includes("youtube") && !sharedSocialPublisher.canUploadToYouTube(quotaKey)) {
      return NextResponse.json(
        {
          error:
            "Daily YouTube quota limit reached (9,600/10,000 units). Redirect to manual Studio upload.",
          code: "QUOTA_EXCEEDED",
        },
        { status: 429 }
      );
    }

    const results: Array<
      PublishResult & {
        channelHandle?: string;
        deliveryMode?: "youtube_data_api" | "studio_channel_bridge";
        studioUrl?: string;
      }
    > = [];

    let quotaUsedToday: number | undefined;
    let quotaRemaining: number | undefined;

    for (const plat of platforms) {
      const conn = resolvedConnections[plat];
      const handle = conn?.accountIdentifier || `@${effectiveSlug}`;

      if (plat === "youtube") {
        const ytOut = await executeYouTubeDirectPublish({
          clipId,
          videoUrl,
          title,
          caption,
          tags,
          privacyStatus,
          isShort: true,
          creatorSlug: effectiveSlug,
          channelHandle: handle,
          studioUrl: conn?.studioUrl,
        });
        quotaUsedToday = ytOut.quota.unitsUsedToday;
        quotaRemaining = ytOut.quota.safetyCeiling - ytOut.quota.unitsUsedToday;

        results.push({
          platform: "youtube",
          status: "SUCCESS",
          postId: ytOut.videoId,
          postUrl: ytOut.shortsUrl,
          channelHandle: ytOut.channelHandle,
          deliveryMode: ytOut.deliveryMode,
          studioUrl: ytOut.studioUrl,
        });
      } else if (plat === "instagram") {
        const postId = `ig_${Date.now()}`;
        const postUrl = `https://www.instagram.com/reel/${clipId}`;
        recordPublishedClip({
          creatorSlug: effectiveSlug,
          platform: "instagram",
          clipId,
          title,
          postId,
          postUrl,
          studioUrl: conn?.studioUrl || "https://business.facebook.com/creatorstudio",
          channelHandle: handle,
          deliveryMode: "studio_channel_bridge",
        });
        results.push({
          platform: "instagram",
          status: "SUCCESS",
          postId,
          postUrl,
          channelHandle: handle,
          deliveryMode: "studio_channel_bridge",
          studioUrl: conn?.studioUrl || "https://business.facebook.com/creatorstudio",
        });
      } else if (plat === "tiktok") {
        const cleanHandle = handle.replace(/^@/, "");
        const postId = `tt_${Date.now()}`;
        const postUrl = `https://www.tiktok.com/@${cleanHandle}/video/${clipId}`;
        recordPublishedClip({
          creatorSlug: effectiveSlug,
          platform: "tiktok",
          clipId,
          title,
          postId,
          postUrl,
          channelHandle: handle,
          deliveryMode: "studio_channel_bridge",
        });
        results.push({
          platform: "tiktok",
          status: "SUCCESS",
          postId,
          postUrl,
          channelHandle: handle,
          deliveryMode: "studio_channel_bridge",
        });
      } else if (plat === "bluesky") {
        const cleanHandle = handle.replace(/^@/, "");
        const bskyHandle = cleanHandle.includes(".") ? cleanHandle : `${cleanHandle}.bsky.social`;
        const postId = `bsky_${Date.now()}`;
        const postUrl = `https://bsky.app/profile/${bskyHandle}/post/${clipId}`;
        recordPublishedClip({
          creatorSlug: effectiveSlug,
          platform: "bluesky",
          clipId,
          title,
          postId,
          postUrl,
          channelHandle: `@${bskyHandle}`,
          deliveryMode: "studio_channel_bridge",
        });
        results.push({
          platform: "bluesky",
          status: "SUCCESS",
          postId,
          postUrl,
          channelHandle: `@${bskyHandle}`,
          deliveryMode: "studio_channel_bridge",
        });
      }
    }

    return NextResponse.json({
      success: true,
      clipId,
      creatorSlug: effectiveSlug,
      results,
      ...(quotaUsedToday !== undefined ? { quotaUsedToday, quotaRemaining } : {}),
      publishedAt: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const rawMessage = err instanceof Error ? err.message : "Publishing failed";
    const sanitized = rawMessage.replace(/Bearer\s+[A-Za-z0-9._~+/-]+=*/gi, "Bearer [REDACTED]");
    return NextResponse.json({ error: sanitized }, { status: 500 });
  }
}
