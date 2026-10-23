import { NextRequest, NextResponse } from "next/server";
import {
  SocialPublisherService,
  SocialPlatform,
  PublishPayload,
  PublishResult,
} from "@/lib/socialPublisher";

const publisher = new SocialPublisherService();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      clipId,
      videoUrl,
      title = "Stream Highlight",
      caption = "",
      platforms = ["reels", "shorts"],
      tiktokPrivacy = "PUBLIC_TO_EVERYONE",
    } = body;

    if (!clipId || !videoUrl) {
      return NextResponse.json(
        { error: "clipId and videoUrl are required fields" },
        { status: 400 }
      );
    }

    const payload: PublishPayload = {
      clipId,
      videoUrl,
      title,
      caption,
      tiktokPrivacy,
    };

    // Validate TikTok payload if selected
    if (platforms.includes("tiktok")) {
      const validation = publisher.validateTikTokPayload(payload);
      if (!validation.isValid) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
      }
    }

    const results: PublishResult[] = [];

    for (const plat of platforms as SocialPlatform[]) {
      if (plat === "youtube") {
        const canUpload = publisher.canUploadToYouTube("creator_default");
        if (!canUpload) {
          results.push({
            platform: "youtube",
            status: "QUOTA_EXCEEDED",
            error:
              "Daily YouTube quota limit reached (9,600/10,000 units). Redirect to manual Studio upload.",
          });
          continue;
        }
        publisher.recordYouTubeUpload("creator_default");
        results.push({
          platform: "youtube",
          status: "SUCCESS",
          postId: `yt_${Date.now()}`,
          postUrl: `https://youtube.com/shorts/mock_${clipId}`,
        });
      } else if (plat === "instagram") {
        results.push({
          platform: "instagram",
          status: "SUCCESS",
          postId: `ig_${Date.now()}`,
          postUrl: `https://instagram.com/reel/mock_${clipId}`,
        });
      } else if (plat === "tiktok") {
        results.push({
          platform: "tiktok",
          status: "SUCCESS",
          postId: `tt_${Date.now()}`,
          postUrl: `https://tiktok.com/@creator/video/mock_${clipId}`,
        });
      } else if (plat === "bluesky") {
        results.push({
          platform: "bluesky",
          status: "SUCCESS",
          postId: `bsky_${Date.now()}`,
          postUrl: `https://bsky.app/profile/creator.bsky.social/post/mock_${clipId}`,
        });
      }
    }

    return NextResponse.json({
      success: true,
      clipId,
      results,
      publishedAt: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Publishing failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
