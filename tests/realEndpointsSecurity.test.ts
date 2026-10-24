import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { GET as socialStatusHandler } from "@/app/api/social/status/route";
import { POST as socialPublishHandler } from "@/app/api/social/publish/route";
import { POST as highlightCutHandler } from "@/app/api/highlights/cut/route";
import { streamConnectRateLimiter } from "@/lib/rateLimiter";

describe("Type 4: STRIDE & OWASP Security Testing (M03, M04, M05)", () => {
  describe("Spoofing Defense (Authentication Enforcement)", () => {
    it("GET /api/social/status without Authorization header returns HTTP 401 Unauthorized", async () => {
      const req = new NextRequest("http://localhost:3000/api/social/status", {
        method: "GET",
      });

      const res = await socialStatusHandler(req);
      const data = await res.json();

      expect(res.status).toBe(401);
      expect(data.error).toContain("Unauthorized");
    });

    it("POST /api/social/publish without Authorization header returns HTTP 401 Unauthorized", async () => {
      const req = new NextRequest("http://localhost:3000/api/social/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clipId: "clip_123",
          videoUrl: "/clips/clip_123.mp4",
        }),
      });

      const res = await socialPublishHandler(req);
      const data = await res.json();

      expect(res.status).toBe(401);
      expect(data.error).toContain("Unauthorized");
    });
  });

  describe("Tampering Defense (Path Traversal & Payload Sanitization)", () => {
    it("POST /api/highlights/cut with vodPath='../../../../etc/passwd' returns HTTP 400 Invalid Path", async () => {
      const req = new NextRequest("http://localhost:3000/api/highlights/cut", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vodPath: "../../../../etc/passwd",
          startTime: 0,
          duration: 10,
        }),
      });

      const res = await highlightCutHandler(req);
      const data = await res.json();

      expect(res.status).toBe(400);
      expect(data.error).toContain("Invalid Path");
    });

    it("POST /api/social/publish with invalid TikTok privacy returns HTTP 422 Unprocessable Entity", async () => {
      const req = new NextRequest("http://localhost:3000/api/social/publish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer valid_creator_session_token",
        },
        body: JSON.stringify({
          clipId: "clip_safe",
          videoUrl: "/clips/clip_safe.mp4",
          platforms: ["tiktok"],
          tiktokPrivacy: "INVALID_PERMISSIONS_LEVEL",
        }),
      });

      const res = await socialPublishHandler(req);
      const data = await res.json();

      expect(res.status).toBe(422);
      expect(data.error).toContain("Invalid TikTok privacy");
    });
  });

  describe("Information Disclosure Defense", () => {
    it("GET /api/social/status response contains zero token strings or secret keys", async () => {
      const req = new NextRequest("http://localhost:3000/api/social/status", {
        method: "GET",
        headers: {
          Authorization: "Bearer creator_session_test",
        },
      });

      const res = await socialStatusHandler(req);
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(data.authenticated).toBe(true);
      expect(data.platforms).toBeDefined();

      const rawResponseStr = JSON.stringify(data);
      expect(rawResponseStr).not.toContain("secret");
      expect(rawResponseStr).not.toContain("access_token");
      expect(rawResponseStr).not.toContain("refresh_token");
      expect(rawResponseStr).not.toContain("token_secret");
    });
  });

  describe("Denial of Service Defense (Rate Limiting)", () => {
    it("stream connect rate limiter clamps client IP to 30 requests/minute", () => {
      const clientIp = "198.51.100.42";
      streamConnectRateLimiter.reset(clientIp);

      // Consume all 30 tokens
      for (let i = 0; i < 30; i++) {
        const res = streamConnectRateLimiter.consume(clientIp);
        expect(res.allowed).toBe(true);
      }

      // 31st request must be denied
      const denied = streamConnectRateLimiter.consume(clientIp);
      expect(denied.allowed).toBe(false);
      expect(denied.retryAfterSeconds).toBeGreaterThanOrEqual(1);

      streamConnectRateLimiter.reset(clientIp);
    });
  });
});
