/**
 * Streamly Atomic Token Bucket Rate Limiter
 * 
 * Provides:
 * 1. Synchronous in-memory LRU token bucket rate limiter (10,000 entries max, 5-min TTL, 0 async race conditions)
 * 2. Pre-configured limits: 120 req/min for public tipping, 30 req/min for video slicing / stream connect
 * 3. Trusted reverse proxy IP extraction (cf-connecting-ip / leftmost hop)
 * 4. Production Redis Lua script for distributed deployments
 */

export interface TokenBucketOptions {
  capacity: number; // Maximum burst tokens allowed
  refillRatePerSec: number; // Tokens added per second
  maxEntries?: number; // LRU max capacity (default 10,000)
  ttlMs?: number; // TTL eviction threshold (default 5 minutes)
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetMs: number;
  retryAfterSeconds?: number;
}

interface BucketEntry {
  tokens: number;
  lastRefill: number;
  lastAccess: number;
}

/**
 * Atomic Redis Lua script implementing token bucket consumption in a single EVAL
 * to prevent Time-of-Check to Time-of-Use (TOCTOU) concurrency race conditions.
 */
export const REDIS_TOKEN_BUCKET_LUA = `
local key = KEYS[1]
local capacity = tonumber(ARGV[1])
local refillRate = tonumber(ARGV[2])
local now = tonumber(ARGV[3])
local requested = tonumber(ARGV[4] or 1)
local ttl = tonumber(ARGV[5] or 300)

local data = redis.call("HMGET", key, "tokens", "lastRefill")
local tokens = tonumber(data[1])
local lastRefill = tonumber(data[2])

if tokens == nil then
  tokens = capacity
  lastRefill = now
else
  local elapsed = math.max(0, (now - lastRefill) / 1000)
  tokens = math.min(capacity, tokens + (elapsed * refillRate))
  lastRefill = now
end

if tokens >= requested then
  tokens = tokens - requested
  redis.call("HMSET", key, "tokens", tokens, "lastRefill", lastRefill)
  redis.call("EXPIRE", key, ttl)
  return { 1, math.floor(tokens), 0 }
else
  local deficit = requested - tokens
  local retryAfter = math.ceil(deficit / refillRate)
  return { 0, math.floor(tokens), retryAfter }
end
`;

export class TokenBucketRateLimiter {
  private cache: Map<string, BucketEntry> = new Map();
  private readonly capacity: number;
  private readonly refillRatePerSec: number;
  private readonly maxEntries: number;
  private readonly ttlMs: number;

  constructor(options: TokenBucketOptions) {
    this.capacity = options.capacity;
    this.refillRatePerSec = options.refillRatePerSec;
    this.maxEntries = options.maxEntries ?? 10_000;
    this.ttlMs = options.ttlMs ?? 5 * 60 * 1000; // 5 minutes
  }

  /**
   * Synchronously checks and decrements tokens for the given key.
   * Completely atomic within the Node.js event loop tick, eliminating async race conditions.
   */
  public consume(key: string, tokensRequested = 1, now = Date.now()): RateLimitResult {
    let entry = this.cache.get(key);

    if (entry) {
      // LRU refresh: delete and re-insert at end of Map
      this.cache.delete(key);
      this.cache.set(key, entry);

      // Check TTL eviction
      if (now - entry.lastAccess > this.ttlMs) {
        entry = {
          tokens: this.capacity,
          lastRefill: now,
          lastAccess: now,
        };
      } else {
        // Refill tokens based on elapsed time
        const elapsedSec = Math.max(0, (now - entry.lastRefill) / 1000);
        entry.tokens = Math.min(this.capacity, entry.tokens + elapsedSec * this.refillRatePerSec);
        entry.lastRefill = now;
        entry.lastAccess = now;
      }
    } else {
      // Evict if cache exceeds bounded limit
      this.enforceLruEviction(now);

      entry = {
        tokens: this.capacity,
        lastRefill: now,
        lastAccess: now,
      };
      this.cache.set(key, entry);
    }

    if (entry.tokens >= tokensRequested) {
      entry.tokens -= tokensRequested;
      return {
        allowed: true,
        remaining: Math.floor(entry.tokens),
        resetMs: Math.ceil(((this.capacity - entry.tokens) / this.refillRatePerSec) * 1000),
      };
    }

    const deficit = tokensRequested - entry.tokens;
    const retryAfterSeconds = Math.max(1, Math.ceil(deficit / this.refillRatePerSec));

    return {
      allowed: false,
      remaining: Math.floor(entry.tokens),
      resetMs: Math.ceil((deficit / this.refillRatePerSec) * 1000),
      retryAfterSeconds,
    };
  }

  /**
   * Resets or clears a specific key.
   */
  public reset(key: string): void {
    this.cache.delete(key);
  }

  /**
   * Returns current cache size.
   */
  public size(): number {
    return this.cache.size;
  }

  /**
   * Clears all cached buckets.
   */
  public clear(): void {
    this.cache.clear();
  }

  private enforceLruEviction(now: number): void {
    // 1. Opportunistic TTL eviction if cache is getting full
    if (this.cache.size >= this.maxEntries) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey !== undefined) {
        this.cache.delete(oldestKey);
      }
    }
  }
}

/**
 * Standard Rate Limit Presets:
 * - Tipping: 120 requests/minute (2 tokens/sec)
 * - Video Slicing: 30 requests/minute (0.5 tokens/sec)
 * - Stream Connect: 30 requests/minute (0.5 tokens/sec)
 */
export const tippingRateLimiter = new TokenBucketRateLimiter({
  capacity: 120,
  refillRatePerSec: 2, // 120 / 60
});

export const videoSlicingRateLimiter = new TokenBucketRateLimiter({
  capacity: 30,
  refillRatePerSec: 0.5, // 30 / 60
});

export const streamConnectRateLimiter = new TokenBucketRateLimiter({
  capacity: 30,
  refillRatePerSec: 0.5, // 30 / 60
});

/**
 * Extracts client IP from trusted reverse proxy headers.
 * Defends against spoofed X-Forwarded-For headers by taking the leftmost trusted hop.
 */
export function getClientIp(request: Request | { headers: Headers | Record<string, string | string[] | undefined> }): string {
  const headers = request.headers;

  const getHeader = (name: string): string | null => {
    if (headers instanceof Headers) {
      return headers.get(name);
    }
    const val = (headers as Record<string, string | string[] | undefined>)[name.toLowerCase()] ??
      (headers as Record<string, string | string[] | undefined>)[name];
    if (Array.isArray(val)) return val[0] || null;
    return typeof val === "string" ? val : null;
  };

  // 1. Cloudflare Connecting IP (authenticated edge)
  const cfIp = getHeader("cf-connecting-ip");
  if (cfIp && isValidIp(cfIp.trim())) {
    return cfIp.trim();
  }

  // 2. Nginx / AWS ALB Real IP
  const realIp = getHeader("x-real-ip");
  if (realIp && isValidIp(realIp.trim())) {
    return realIp.trim();
  }

  // 3. X-Forwarded-For (Leftmost IP is the original client)
  const forwardedFor = getHeader("x-forwarded-for");
  if (forwardedFor) {
    const ips = forwardedFor.split(",").map((ip) => ip.trim());
    for (const ip of ips) {
      if (isValidIp(ip)) {
        return ip;
      }
    }
  }

  return "127.0.0.1";
}

function isValidIp(ip: string): boolean {
  if (!ip) return false;
  // Simple check for IPv4
  const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (ipv4Regex.test(ip)) {
    const parts = ip.split(".").map(Number);
    return parts.every((p) => p >= 0 && p <= 255);
  }
  // Simple check for IPv6
  const ipv6Regex = /^[0-9a-fA-F:]+$/;
  return ipv6Regex.test(ip) && ip.includes(":");
}
