import { NextRequest, NextResponse } from "next/server";
import { STUDIO_CREATOR_PROFILES } from "@/lib/creatorProfiles";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const normalizedSlug = slug?.toLowerCase() || "aarav";
  const matched = STUDIO_CREATOR_PROFILES[normalizedSlug];

  const creator = matched
    ? {
        slug: matched.slug,
        name: matched.displayName,
        handle: matched.handle,
        avatar: matched.avatarUrl,
        verified: matched.verified,
        upiId: matched.upiId,
        category: matched.category,
        subscribers: matched.subscribers,
        activeGoal: matched.goal?.title || "Live Stream Goal",
      }
    : {
        slug: normalizedSlug,
        name: normalizedSlug.charAt(0).toUpperCase() + normalizedSlug.slice(1),
        handle: `@${normalizedSlug}`,
        avatar: "/brand/streamly-icon.png",
        verified: true,
        upiId: `${normalizedSlug}@okhdfcbank`,
        category: "Streamer",
        subscribers: "100K",
        activeGoal: "Live Stream Goal",
      };

  return NextResponse.json({
    success: true,
    data: creator,
  });
}
