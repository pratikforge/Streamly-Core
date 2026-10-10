import { NextRequest, NextResponse } from "next/server";
import { liveStreamSession } from "@/lib/liveStreamSession";

export async function GET() {
  const summary = liveStreamSession.getSessionSummary();
  return NextResponse.json({
    success: true,
    session: summary,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, action } = body;

    if (action === "reset") {
      liveStreamSession.resetSession(body);
      return NextResponse.json({
        success: true,
        message: "Live stream session reset successfully.",
        session: liveStreamSession.getSessionSummary(),
      });
    }

    let createdEvent: unknown = null;

    if (type === "chat") {
      createdEvent = liveStreamSession.addChat({
        author: body.author || body.user || body.username,
        text: body.text || body.message,
        timestamp: body.timestamp,
      });
    } else if (type === "donation") {
      createdEvent = liveStreamSession.addDonation({
        donor: body.donor || body.user,
        amount: Number(body.amount) || 0,
        message: body.message || body.text,
        timestamp: body.timestamp,
      });
    } else if (type === "goal") {
      createdEvent = liveStreamSession.addGoal({
        id: body.id,
        title: body.title || "Stream Goal",
        target: Number(body.target) || 1000,
        current: Number(body.current) || 0,
        timestamp: body.timestamp,
        completed: body.completed,
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid event type. Must be 'chat', 'donation', or 'goal'.",
        },
        { status: 400 }
      );
    }

    const summary = liveStreamSession.getSessionSummary();

    return NextResponse.json({
      success: true,
      event: createdEvent,
      session: summary,
    });
  } catch (err: any) {
    console.error("[api/stream/live-event] Error processing live event:", err?.message || err);
    return NextResponse.json(
      {
        success: false,
        error: err?.message || "Failed to process live stream event.",
      },
      { status: 500 }
    );
  }
}
