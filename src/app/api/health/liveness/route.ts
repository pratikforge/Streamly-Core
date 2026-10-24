import { NextResponse } from "next/server";

/**
 * Liveness Probe (/livez)
 * Unconditional HTTP 200 ping to verify Node.js event loop is alive.
 * Execution SLA: < 1ms, zero external dependencies or database checks.
 */
export async function GET() {
  return NextResponse.json(
    {
      status: "ALIVE",
      uptime: process.uptime(),
      timestamp: Date.now(),
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}
