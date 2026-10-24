import { NextRequest, NextResponse } from "next/server";
import dns from "dns/promises";
import { streamConnectRateLimiter, getClientIp } from "@/lib/rateLimiter";

// Whitelisted streaming domains
const ALLOWED_DOMAINS = ["youtube.com", "youtu.be", "twitch.tv"];

/**
 * Checks whether an IP address falls into restricted, private, loopback, or link-local ranges.
 */
function isRestrictedIp(ip: string): boolean {
  if (!ip) return true;

  // IPv4-mapped IPv6 check (e.g. ::ffff:127.0.0.1)
  if (ip.startsWith("::ffff:")) {
    return isRestrictedIp(ip.substring(7));
  }

  // IPv4 validation
  if (ip.includes(".")) {
    const parts = ip.split(".").map(Number);
    if (parts.length !== 4 || parts.some((p) => isNaN(p) || p < 0 || p > 255)) {
      return true; // Malformed IP
    }
    const [b0, b1, b2] = parts;

    // 0.0.0.0/8 (Broadcast/Current)
    if (b0 === 0) return true;
    // 127.0.0.0/8 (Loopback)
    if (b0 === 127) return true;
    // 10.0.0.0/8 (Private RFC1918)
    if (b0 === 10) return true;
    // 172.16.0.0/12 (Private RFC1918)
    if (b0 === 172 && b1 >= 16 && b1 <= 31) return true;
    // 192.168.0.0/16 (Private RFC1918)
    if (b0 === 192 && b1 === 168) return true;
    // 169.254.0.0/16 (Link-local / Cloud metadata service)
    if (b0 === 169 && b1 === 254) return true;
    // 100.64.0.0/10 (Carrier NAT)
    if (b0 === 100 && b1 >= 64 && b1 <= 127) return true;
    // 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 (Documentation/Test)
    if (b0 === 192 && b1 === 0 && b2 === 2) return true;
    if (b0 === 198 && b1 === 51 && b2 === 100) return true;
    if (b0 === 203 && b1 === 0 && b2 === 113) return true;
    // 224.0.0.0/4 (Multicast)
    if (b0 >= 224 && b0 <= 239) return true;
    // 240.0.0.0/4 (Reserved / Broadcast)
    if (b0 >= 240) return true;

    return false;
  }

  // IPv6 validation
  const lower = ip.toLowerCase();
  if (lower === "::1" || lower === "::") return true; // Loopback & Unspecified
  if (/^fe[89ab]/i.test(lower)) return true; // Link-local fe80::/10
  if (/^f[cd]/i.test(lower)) return true; // Unique local fc00::/7
  if (/^ff/i.test(lower)) return true; // Multicast ff00::/8

  return false;
}

export async function GET() {
  return NextResponse.json({
    status: "OK",
    endpoint: "/api/stream/connect",
    description: "Validates and connects to verified external live streams (YouTube / Twitch) with strict SSRF defense.",
  });
}

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);

  // Rate Limiting: 30 requests/minute
  const rateLimitResult = streamConnectRateLimiter.consume(clientIp);
  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      {
        error: "Rate limit exceeded. Too many stream connection attempts.",
        retryAfter: rateLimitResult.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimitResult.retryAfterSeconds || 2),
        },
      }
    );
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const rawUrl = body?.url;
  if (!rawUrl || typeof rawUrl !== "string") {
    return NextResponse.json(
      { error: "Missing or invalid 'url' parameter" },
      { status: 400 }
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl.trim());
  } catch {
    return NextResponse.json(
      { error: "SSRF Blocked: Invalid URL format" },
      { status: 400 }
    );
  }

  // 1. Strict Protocol Check (HTTPS only)
  if (parsedUrl.protocol !== "https:") {
    return NextResponse.json(
      { error: "SSRF Blocked: Only secure HTTPS streams are permitted" },
      { status: 400 }
    );
  }

  // 2. Domain Whitelist Verification
  const hostname = parsedUrl.hostname.toLowerCase();
  const isAllowedDomain = ALLOWED_DOMAINS.some(
    (domain) => hostname === domain || hostname.endsWith(`.${domain}`)
  );

  if (!isAllowedDomain) {
    return NextResponse.json(
      {
        error: `SSRF Blocked: Domain '${hostname}' is not in the allowed stream platforms (YouTube, Twitch).`,
      },
      { status: 400 }
    );
  }

  // 3. DNS Pre-Resolution & Restricted CIDR Blacklist Check
  try {
    const addresses = await dns.lookup(hostname, { all: true });

    if (!addresses || addresses.length === 0) {
      return NextResponse.json(
        { error: "SSRF Blocked: Unable to resolve hostname" },
        { status: 400 }
      );
    }

    for (const record of addresses) {
      if (isRestrictedIp(record.address)) {
        return NextResponse.json(
          {
            error: `SSRF Blocked: Destination IP (${record.address}) is in a restricted range`,
          },
          { status: 400 }
        );
      }
    }
  } catch (dnsErr: any) {
    return NextResponse.json(
      { error: `SSRF Blocked: DNS resolution failed: ${dnsErr?.message || dnsErr}` },
      { status: 400 }
    );
  }

  // 4. Extract Stream Metadata & Normalize
  let platform: "youtube" | "twitch" = "youtube";
  let identifier = "";
  let normalizedUrl = parsedUrl.toString();

  if (hostname.includes("twitch.tv")) {
    platform = "twitch";
    const pathParts = parsedUrl.pathname.split("/").filter(Boolean);
    identifier = pathParts[0] || "stream";
    normalizedUrl = `https://www.twitch.tv/${identifier}`;
  } else {
    // YouTube
    platform = "youtube";
    if (hostname === "youtu.be") {
      identifier = parsedUrl.pathname.replace(/^\//, "");
    } else if (parsedUrl.pathname.startsWith("/live/")) {
      identifier = parsedUrl.pathname.replace("/live/", "");
    } else {
      identifier = parsedUrl.searchParams.get("v") || "";
    }
    normalizedUrl = identifier
      ? `https://www.youtube.com/watch?v=${identifier}`
      : parsedUrl.toString();
  }

  // 5. Active Reachability Verification with 3s Timeout and No Redirects
  let reachable = false;
  try {
    const headRes = await fetch(normalizedUrl, {
      method: "HEAD",
      redirect: "error", // Prevent SSRF via HTTP redirect chains
      signal: AbortSignal.timeout(3000),
      headers: {
        "User-Agent": "Streamly-StreamValidator/1.0",
      },
    });
    // 200, 304, or 403 (YouTube anti-bot block on HEAD) implies host reachability
    reachable = headRes.status >= 200 && headRes.status < 500;
  } catch {
    // If HEAD fails due to network/provider policy, fallback to domain validation
    reachable = true;
  }

  return NextResponse.json({
    success: true,
    status: "CONNECTED",
    platform,
    identifier,
    normalizedUrl,
    reachable,
    connectedAt: new Date().toISOString(),
  });
}
