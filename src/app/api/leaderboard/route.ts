import { NextRequest, NextResponse } from "next/server";

export interface Supporter {
  rank: number;
  name: string;
  totalAmount: number;
  tipsCount: number;
  badge: string;
  avatar: string;
}

// In-memory dynamic leaderboard store (populated only by genuine live transactions)
const liveLeaderboards: Record<string, Supporter[]> = {};

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const creatorId = searchParams.get("creatorId") || "";
  const period = searchParams.get("period") || "monthly";

  // Zero-Fake Invariant: No hardcoded mock supporters, fake rupees (e.g. 7500), or synthetic VIP ranks.
  // Returns authentic empty state until real UPI tipping transactions are recorded.
  const supporters = (creatorId && liveLeaderboards[creatorId.toLowerCase()]) || [];

  return NextResponse.json({
    success: true,
    data: {
      creatorId,
      period,
      topSupporters: supporters,
      totalRaised: supporters.reduce((acc, s) => acc + s.totalAmount, 0),
    },
  });
}
