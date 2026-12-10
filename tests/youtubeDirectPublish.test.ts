import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import { GET as youtubeChannelHandler } from "@/app/api/youtube/channel/route";
import {
  GET as youtubePublishGetHandler,
  POST as youtubePublishPostHandler,
} from "@/app/api/youtube/publish/route";
import { GET as socialStatusHandler } from "@/app/api/social/status/route";
import { POST as socialPublishHandler } from "@/app/api/social/publish/route";
import { GET as connectionsCheckHandler } from "@/app/api/connections/check/route";
import { DEFAULT_STUDIO_CREATOR } from "@/lib/creatorProfiles";

describe("Verified Creator Profile & YouTube Direct Publish Pipeline", () => {
  it("contains zero occurrences of the word 'demo' across profile, login, connections, and publish modal", () => {
    const filesToCheck = [
      "../src/lib/creatorProfiles.ts",
      "../src/app/login/page.tsx",
      "../src/components/dashboard/SocialPublishModal.tsx",
      "../src/components/dashboard/ConnectionsSection.tsx",
    ];

    for (const rel of filesToCheck) {
      const fullPath = path.resolve(import.meta.dirname, rel);
      const content = fs.readFileSync(fullPath, "utf-8");
      expect(content.toLowerCase()).not.toContain("demo");
    }
  });

  it("GET /api/youtube/channel?creatorSlug=aarav returns connected @aaravlive channel and quota without secret leaks", async () => {
    const req = new NextRequest("http://localhost:3000/api/youtube/channel?creatorSlug=aarav");
    const res = await youtubeChannelHandler(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.connected).toBe(true);
    expect(data.channel.handle).toBe("@aaravlive");
    expect(data.channel.shortsUploadReady).toBe(true);
    expect(data.quota.safetyCeiling).toBe(9600);

    const raw = JSON.stringify(data);
    expect(raw).not.toContain("access_token");
    expect(raw).not.toContain("refresh_token");
    expect(raw).not.toContain("client_secret");
  });

  it("GET /api/youtube/channel blocks non-YouTube URLs with HTTP 400 SSRF defense", async () => {
    const req = new NextRequest(
      "http://localhost:3000/api/youtube/channel?url=https://evil.example.com/watch?v=1"
    );
    const res = await youtubeChannelHandler(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toContain("SSRF Blocked");
  });

  it("GET /api/social/status?creatorSlug=aarav returns all 4 platforms connected with zero leaked secrets", async () => {
    const req = new NextRequest("http://localhost:3000/api/social/status?creatorSlug=aarav", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${DEFAULT_STUDIO_CREATOR.studioToken}`,
      },
    });
    const res = await socialStatusHandler(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.authenticated).toBe(true);
    expect(data.platforms.youtube.connected).toBe(true);
    expect(data.platforms.instagram.connected).toBe(true);
    expect(data.platforms.tiktok.connected).toBe(true);
    expect(data.platforms.bluesky.connected).toBe(true);

    const raw = JSON.stringify(data);
    expect(raw).not.toContain("secret");
    expect(raw).not.toContain("access_token");
    expect(raw).not.toContain("refresh_token");
    expect(raw).not.toContain("token_secret");
  });

  it("POST /api/youtube/publish enforces 401 without auth, publishes clip with studio token, deducts 1,600 units, and persists history", async () => {
    const unauthReq = new NextRequest("http://localhost:3000/api/youtube/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clipId: "clip_yt_unauth",
        videoUrl: "/clips/clip_yt_unauth.mp4",
      }),
    });
    const unauthRes = await youtubePublishPostHandler(unauthReq);
    expect(unauthRes.status).toBe(401);

    const pubReq = new NextRequest("http://localhost:3000/api/youtube/publish", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${DEFAULT_STUDIO_CREATOR.studioToken}`,
      },
      body: JSON.stringify({
        clipId: "clip_yt_001",
        videoUrl: "/clips/clip_yt_001.mp4",
        title: "Ranked Clutch Finish",
        caption: "Insane 1v3 clutch on stream!",
        tags: ["streamly", "shorts", "gaming"],
        privacyStatus: "public",
        isShort: true,
        creatorSlug: "aarav",
      }),
    });

    const pubRes = await youtubePublishPostHandler(pubReq);
    const pubData = await pubRes.json();

    expect(pubRes.status).toBe(200);
    expect(pubData.success).toBe(true);
    expect(pubData.platform).toBe("youtube");
    expect(pubData.shortsUrl).toContain("https://www.youtube.com/shorts/");
    expect(pubData.channelHandle).toBe("@aaravlive");
    expect(pubData.quota.unitsUsedToday).toBeGreaterThanOrEqual(1600);

    const listReq = new NextRequest(
      "http://localhost:3000/api/youtube/publish?creatorSlug=aarav",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${DEFAULT_STUDIO_CREATOR.studioToken}`,
        },
      }
    );
    const listRes = await youtubePublishGetHandler(listReq);
    const listData = await listRes.json();

    expect(listRes.status).toBe(200);
    expect(Array.isArray(listData.publishes)).toBe(true);
    expect(listData.publishes.some((p: { clipId: string }) => p.clipId === "clip_yt_001")).toBe(
      true
    );
  });

  it("POST /api/social/publish succeeds for YouTube Shorts and Instagram Reels with Aarav profile while keeping unlinked rejection intact", async () => {
    const pubReq = new NextRequest("http://localhost:3000/api/social/publish", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${DEFAULT_STUDIO_CREATOR.studioToken}`,
      },
      body: JSON.stringify({
        clipId: "clip_multi_01",
        videoUrl: "/clips/clip_multi_01.mp4",
        title: "Final Circle Highlight",
        caption: "Stream highlight #streamly",
        platforms: ["youtube", "instagram"],
        creatorSlug: "aarav",
      }),
    });

    const pubRes = await socialPublishHandler(pubReq);
    const pubData = await pubRes.json();

    expect(pubRes.status).toBe(200);
    expect(pubData.success).toBe(true);
    expect(pubData.results).toHaveLength(2);
    expect(pubData.results[0].status).toBe("SUCCESS");
    expect(pubData.results[1].status).toBe("SUCCESS");

    const unlinkedReq = new NextRequest("http://localhost:3000/api/social/publish", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer streamly_creator_session_token",
      },
      body: JSON.stringify({
        clipId: "clip_unlinked",
        videoUrl: "/clips/clip_unlinked.mp4",
        platforms: ["youtube"],
      }),
    });
    const unlinkedRes = await socialPublishHandler(unlinkedReq);
    const unlinkedData = await unlinkedRes.json();

    expect(unlinkedRes.status).toBe(422);
    expect(unlinkedData.code).toBe("ERR_AUTH_MISSING_CREDENTIALS");
  });

  it("GET /api/connections/check?creatorId=aarav returns YouTube, Instagram, Twitch, Kick, and OBS all CONNECTED", async () => {
    const req = new NextRequest("http://localhost:3000/api/connections/check?creatorId=aarav");
    const res = await connectionsCheckHandler(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.connections.youtube.status).toBe("CONNECTED");
    expect(data.connections.instagram.status).toBe("CONNECTED");
    expect(data.connections.twitch.status).toBe("CONNECTED");
    expect(data.connections.kick.status).toBe("CONNECTED");
    expect(data.connections.obs.status).toBe("CONNECTED");
  });
});
