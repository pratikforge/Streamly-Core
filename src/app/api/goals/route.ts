import { NextRequest, NextResponse } from "next/server";
import { Goal, UpdateGoalSchema } from "@/schemas/goal";

// Dynamic In-memory Goal store for creators (Clean Zero-Fake Invariant: currentAmount starts at 0)
const goalsDb: Record<string, Goal> = {
  casetoo: {
    id: "goal-casetoo-1",
    creatorId: "casetoo",
    title: "New 4K Dual PC Streaming Setup",
    targetAmount: 150000,
    currentAmount: 0,
    active: true,
  },
  dynamogaming: {
    id: "goal-dynamo-1",
    creatorId: "dynamogaming",
    title: "Community Stream Milestone",
    targetAmount: 500000,
    currentAmount: 0,
    active: true,
  },
};

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const creatorId = searchParams.get("creatorId") || "casetoo";

  const goal = goalsDb[creatorId.toLowerCase()] || {
    id: `goal-${creatorId}-1`,
    creatorId,
    title: "Live Stream Goal",
    targetAmount: 100000,
    currentAmount: 0,
    active: true,
  };

  return NextResponse.json({ success: true, data: goal });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = UpdateGoalSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid goal update payload",
          issues: validated.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { creatorId, title, targetAmount, currentAmount } = validated.data;
    const existing = goalsDb[creatorId.toLowerCase()] || {
      id: `goal-${creatorId}-${Date.now()}`,
      creatorId,
      title: "Stream Goal",
      targetAmount: 100000,
      currentAmount: 0,
      active: true,
    };

    const updated: Goal = {
      ...existing,
      ...(title !== undefined && { title }),
      ...(targetAmount !== undefined && { targetAmount }),
      ...(currentAmount !== undefined && { currentAmount }),
    };

    goalsDb[creatorId.toLowerCase()] = updated;

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Error updating goal:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update goal" },
      { status: 500 }
    );
  }
}
