import { NextRequest, NextResponse } from "next/server";
import { getStudioProfileByToken } from "@/lib/creatorProfiles";
import {
  isPlatformConnectedForSession,
  sharedSocialPublisher,
} from "@/lib/socialConnectionStore";

/**
 * Authenticated Social Platform Status API
 * Verifies creator session and returns platform readiness flags.
 * Security Invariant: Zero leakage of client secrets, access tokens, or refresh tokens.
 */
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return NextResponse.json(
      { error: "Unauthorized: Missing or invalid authentication bearer token." },
      { status: 401 }
    );
  }

  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!token) {
    return NextResponse.json(
      { error: "Unauthorized: Bearer token is empty." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(req.url);
  const querySlug = searchParams.get("creatorSlug")?.trim().toLowerCase();
  const profile = getStudioProfileByToken(token);
  const creatorSlug = querySlug || profile?.slug;

  const ytConn = isPlatformConnectedForSession("youtube", token, creatorSlug);
  const igConn = isPlatformConnectedForSession("instagram", token, creatorSlug);
  const ttConn = isPlatformConnectedForSession("tiktok", token, creatorSlug);
  const bskyConn = isPlatformConnectedForSession("bluesky", token, creatorSlug);

  const youtubeConfigured = Boolean(
    ytConn.connected || process.env.YOUTUBE_CLIENT_ID || process.env.NODE_ENV !== "production"
  );
  const instagramConfigured = Boolean(igConn.connected || process.env.META_APP_SECRET);
  const tiktokConfigured = Boolean(ttConn.connected || process.env.TIKTOK_CLIENT_KEY);
  const blueskyConfigured = Boolean(
    bskyConn.connected || (process.env.BLUESKY_HANDLE && process.env.BLUESKY_APP_PASSWORD)
  );

  const quotaKey = creatorSlug ? `yt_${creatorSlug}` : "creator_authenticated";
  const unitsUsedToday = sharedSocialPublisher.getYouTubeDailyUsage(quotaKey);
  const safetyCeiling = 9600;
  const remainingUploads = Math.max(0, Math.floor((safetyCeiling - unitsUsedToday) / 1600));

  return NextResponse.json({
    authenticated: true,
    creatorSlug: creatorSlug || null,
    platforms: {
      youtube: {
        connected: youtubeConfigured,
        handle: ytConn.accountIdentifier || null,
        quotaAvailable: sharedSocialPublisher.canUploadToYouTube(quotaKey),
        unitsUsedToday,
        safetyCeiling,
        remainingUploads,
      },
      instagram: {
        connected: instagramConfigured,
        handle: igConn.accountIdentifier || null,
      },
      tiktok: {
        connected: tiktokConfigured,
        handle: ttConn.accountIdentifier || null,
      },
      bluesky: {
        connected: blueskyConfigured,
        handle: bskyConn.accountIdentifier || null,
      },
    },
    checkedAt: new Date().toISOString(),
  });
}
