import { NextResponse } from "next/server";
import { workerPool } from "@/lib/workerPool";

/**
 * Readiness Probe (/readyz)
 * Anti-cascading health probe checking worker queue depth.
 * Returns HTTP 200 when worker pool can accept jobs.
 * Returns HTTP 503 (SHEDDING_LOAD) when worker queue is saturated, allowing upstream
 * load balancers (e.g. Kubernetes, AWS ALB) to shed traffic without killing the container.
 */
export async function GET() {
  const status = workerPool.getStatus();

  if (workerPool.canAccept()) {
    return NextResponse.json(
      {
        status: "READY",
        pool: status,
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

  return NextResponse.json(
    {
      status: "SHEDDING_LOAD",
      error: "Worker queue depth exceeds saturation threshold",
      pool: status,
      timestamp: Date.now(),
    },
    {
      status: 503,
      headers: {
        "Retry-After": "5",
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}
