import { NextRequest, NextResponse } from "next/server";
import { getStudioProfileBySlug } from "@/lib/creatorProfiles";
import {
  getCreatorConnections,
  listPublishedClips,
  sharedSocialPublisher,
} from "@/lib/socialConnectionStore";

const ALLOWED_YT_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
]);

function extractYouTubeVideoId(parsed: URL): string {
  const host = parsed.hostname.toLowerCase();
  if (host === "youtu.be") {
    return parsed.pathname.replace(/^\//, "").split("/")[0] || "";
  }
  if (parsed.pathname.startsWith("/live/") || parsed.pathname.startsWith("/shorts/")) {
    return parsed.pathname.split("/")[2] || "";
  }
  return parsed.searchParams.get("v") || "";
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const videoUrlParam = searchParams.get("url");

  if (videoUrlParam) {
    let parsed: URL;
    try {
      parsed = new URL(videoUrlParam.trim());
    } catch {
      return NextResponse.json(
        { error: "SSRF Blocked: Invalid YouTube URL format." },
        { status: 400 }
      );
    }

    if (parsed.protocol !== "https:" || !ALLOWED_YT_HOSTS.has(parsed.hostname.toLowerCase())) {
      return NextResponse.json(
        { error: "SSRF Blocked: Only HTTPS youtube.com or youtu.be URLs are permitted." },
        { status: 400 }
      );
    }

    const videoId = extractYouTubeVideoId(parsed);
    const watchUrl = videoId
      ? `https://www.youtube.com/watch?v=${videoId}`
      : parsed.toString();

    let title = videoId ? `YouTube Stream (${videoId})` : "YouTube Live Stream";
    let authorName = "YouTube Creator";
    let authorUrl = "https://www.youtube.com";
    let thumbnailUrl = videoId
      ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
      : "";
    let reachable = false;

    try {
      const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`;
      const oembedRes = await fetch(oembedUrl, {
        method: "GET",
        signal: AbortSignal.timeout(3000),
      });
      if (oembedRes.ok) {
        const data = (await oembedRes.json()) as {
          title?: string;
          author_name?: string;
          author_url?: string;
          thumbnail_url?: string;
        };
        reachable = true;
        if (data.title) title = data.title;
        if (data.author_name) authorName = data.author_name;
        if (data.author_url) authorUrl = data.author_url;
        if (data.thumbnail_url) thumbnailUrl = data.thumbnail_url;
      }
    } catch {
      reachable = false;
    }

    return NextResponse.json({
      success: true,
      mode: "oembed",
      reachable,
      videoId,
      title,
      authorName,
      authorUrl,
      thumbnailUrl,
      watchUrl,
    });
  }

  const creatorSlug = (searchParams.get("creatorSlug") || "aarav").trim().toLowerCase();
  const profile = getStudioProfileBySlug(creatorSlug);
  const connections = getCreatorConnections(creatorSlug);
  const ytConn = connections.youtube;
  const envConfigured = Boolean(
    process.env.YOUTUBE_ACCESS_TOKEN || process.env.GOOGLE_CLIENT_SECRET
  );

  let apiReachable = false;
  try {
    const probe = await fetch(
      "https://www.googleapis.com/discovery/v1/apis/youtube/v3/rest",
      {
        method: "HEAD",
        signal: AbortSignal.timeout(2000),
      }
    );
    apiReachable = probe.ok || probe.status === 405 || probe.status === 200;
  } catch {
    apiReachable = false;
  }

  let liveTitle = ytConn?.channelTitle || (profile ? `${profile.displayName} Live` : undefined);
  let liveSubscribers = profile?.subscribers || "0";

  if (process.env.YOUTUBE_ACCESS_TOKEN) {
    try {
      const chRes = await fetch(
        "https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true",
        {
          method: "GET",
          headers: { Authorization: `Bearer ${process.env.YOUTUBE_ACCESS_TOKEN}` },
          signal: AbortSignal.timeout(3000),
        }
      );
      if (chRes.ok) {
        const chData = (await chRes.json()) as {
          items?: Array<{
            snippet?: { title?: string };
            statistics?: { subscriberCount?: string };
          }>;
        };
        const first = chData.items?.[0];
        if (first?.snippet?.title) liveTitle = first.snippet.title;
        if (first?.statistics?.subscriberCount) liveSubscribers = first.statistics.subscriberCount;
      }
    } catch {
      // Keep profile metadata when live Data API call times out
    }
  }

  const connected = Boolean(ytConn || envConfigured);
  const quotaKey = `yt_${creatorSlug}`;
  const unitsUsedToday = sharedSocialPublisher.getYouTubeDailyUsage(quotaKey);
  const safetyCeiling = 9600;
  const unitsPerUpload = 1600;
  const remainingUploads = Math.max(0, Math.floor((safetyCeiling - unitsUsedToday) / unitsPerUpload));
  const canUpload = sharedSocialPublisher.canUploadToYouTube(quotaKey);

  return NextResponse.json({
    success: true,
    connected,
    channel: {
      creatorSlug,
      handle: ytConn?.accountIdentifier || (connected ? `@${creatorSlug}` : null),
      channelId: ytConn?.channelId || null,
      title: connected ? liveTitle || `@${creatorSlug}` : null,
      subscribers: connected ? liveSubscribers : null,
      studioUrl: ytConn?.studioUrl || "https://studio.youtube.com/channel/live",
      shortsUploadReady: connected && canUpload,
      apiReachable,
      authMode: process.env.YOUTUBE_ACCESS_TOKEN ? "youtube_data_api" : "studio_channel_bridge",
    },
    quota: {
      unitsUsedToday,
      unitsPerUpload,
      safetyCeiling,
      dailyLimit: 10000,
      remainingUploads,
      canUpload,
    },
    recentPublishes: listPublishedClips(creatorSlug, "youtube").slice(0, 10),
    checkedAt: new Date().toISOString(),
  });
}
