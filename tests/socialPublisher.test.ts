import { describe, it, expect, vi } from "vitest";
import crypto from "node:crypto";
import {
  SocialPublisherService,
  parseMetaSignedRequest,
  getPacificTimeDateKey,
  SocialAccount,
  PublishPayload,
  isTokenExpired,
} from "@/lib/socialPublisher";

describe("M05: Multi-Platform Direct Social Publishing & Quota Engine", () => {
  const secret = "test_meta_app_secret_12345";

  // Helper to construct a valid Meta HMAC-SHA256 signed request
  function createSignedRequest(data: object, appSecret: string): string {
    const payloadStr = Buffer.from(JSON.stringify(data)).toString("base64url");
    const hmac = crypto.createHmac("sha256", appSecret);
    hmac.update(payloadStr);
    const sigStr = hmac.digest("base64url");
    return `${sigStr}.${payloadStr}`;
  }

  // ============================================================================
  // TYPE 1: Complexity & Backoff Performance
  // ============================================================================
  describe("Type 1: Complexity & Polling Performance", () => {
    it("Polls async video containers with backoff without blocking event loop", async () => {
      const publisher = new SocialPublisherService();
      let pollAttempts = 0;

      // Mock container status checker: returns IN_PROGRESS 2 times then FINISHED
      const mockStatusChecker = vi.fn().mockImplementation(async () => {
        pollAttempts++;
        if (pollAttempts < 3) {
          return { status_code: "IN_PROGRESS" };
        }
        return { status_code: "FINISHED" };
      });

      const t0 = performance.now();
      const status = await publisher.pollInstagramContainer(
        "mock_container_123",
        "mock_token",
        mockStatusChecker,
        { initialDelayMs: 5, maxDelayMs: 20, maxAttempts: 5 }
      );
      const t1 = performance.now();

      expect(status).toBe("FINISHED");
      expect(pollAttempts).toBe(3);
      expect(t1 - t0).toBeLessThan(200); // Backoff with simulated fast delay executes promptly
    });
  });

  // ============================================================================
  // TYPE 2: Logic Testing (YouTube Quota, Token Expiry, Platform Validation)
  // ============================================================================
  describe("Type 2: Functional Logic & Pacific Time Quota Tracking", () => {
    it("Calculates daily quota date key strictly aligned to America/Los_Angeles (Pacific Time)", () => {
      // 2026-10-24 02:00:00 UTC is 2026-10-23 19:00:00 PDT
      const testDateUTC = new Date("2026-10-24T02:00:00Z");
      const key = getPacificTimeDateKey(testDateUTC);
      expect(key).toBe("2026-10-23");
    });

    it("YouTube quota tracker halts server uploads when 9,600 units are reached", async () => {
      const publisher = new SocialPublisherService();

      // Reset test user quota
      publisher.resetDailyQuota("user_yt_1");

      // Initial budget check: 0 units used, 1,600 units required -> Allowed
      expect(publisher.canUploadToYouTube("user_yt_1")).toBe(true);

      // Record 5 uploads: 5 * 1600 = 8,000 units
      for (let i = 0; i < 5; i++) {
        publisher.recordYouTubeUpload("user_yt_1");
      }
      expect(publisher.getYouTubeDailyUsage("user_yt_1")).toBe(8000);
      expect(publisher.canUploadToYouTube("user_yt_1")).toBe(true);

      // 6th upload: 8,000 + 1,600 = 9,600 units (Exact safety threshold)
      publisher.recordYouTubeUpload("user_yt_1");
      expect(publisher.getYouTubeDailyUsage("user_yt_1")).toBe(9600);

      // Next upload would exceed 9,600 units limit -> Must be halted to prevent quota bankruptcy
      expect(publisher.canUploadToYouTube("user_yt_1")).toBe(false);
    });

    it("Detects expired and near-expiry tokens within 5-minute threshold", () => {
      const now = Date.now();

      const validAccount: SocialAccount = {
        platform: "instagram",
        accountId: "ig_1",
        accountName: "@streamly_creator",
        accessToken: "valid_tok",
        expiresAt: now + 600 * 1000, // 10 minutes remaining -> Valid
      };
      expect(isTokenExpired(validAccount)).toBe(false);

      const nearExpiryAccount: SocialAccount = {
        platform: "youtube",
        accountId: "yt_1",
        accountName: "StreamerYT",
        accessToken: "expiring_tok",
        expiresAt: now + 120 * 1000, // 2 minutes remaining (< 5m threshold) -> Expired
      };
      expect(isTokenExpired(nearExpiryAccount)).toBe(true);

      const expiredAccount: SocialAccount = {
        platform: "tiktok",
        accountId: "tt_1",
        accountName: "@streamer_tt",
        accessToken: "old_tok",
        expiresAt: now - 1000, // Already expired
      };
      expect(isTokenExpired(expiredAccount)).toBe(true);
    });

    it("Validates TikTok privacy level schemas", () => {
      const publisher = new SocialPublisherService();

      const validPayload: PublishPayload = {
        clipId: "clip_01",
        videoUrl: "https://example.com/clip.mp4",
        title: "Crazy 1v4 Ace",
        caption: "Insane clutch on stream! #gaming",
        tiktokPrivacy: "PUBLIC_TO_EVERYONE",
      };
      expect(publisher.validateTikTokPayload(validPayload).isValid).toBe(true);

      const invalidPayload: PublishPayload = {
        clipId: "clip_02",
        videoUrl: "https://example.com/clip.mp4",
        title: "Test",
        caption: "Test",
        tiktokPrivacy: "INVALID_PRIVACY" as any,
      };
      expect(publisher.validateTikTokPayload(invalidPayload).isValid).toBe(false);
    });
  });

  // ============================================================================
  // TYPE 3: UI & Contract Testing (Meta Deletion URL & Code)
  // ============================================================================
  describe("Type 3: Meta Data Deletion Contract Verification", () => {
    it("Generates compliant Meta Data Deletion response payload with confirmation code", () => {
      const publisher = new SocialPublisherService();
      const userId = "meta_user_9988";
      const result = publisher.generateDataDeletionResponse(userId, "https://streamly.live");

      expect(result.url).toContain("/auth/meta/deletion-status/");
      expect(result.confirmation_code).toBeTruthy();
      expect(result.confirmation_code.length).toBeGreaterThanOrEqual(16);
    });
  });

  // ============================================================================
  // TYPE 4: QA & Security Testing (STRIDE / HMAC Signature Verification)
  // ============================================================================
  describe("Type 4: STRIDE Threat Modeling & Cryptographic Verification", () => {
    it("Verifies authentic Meta HMAC-SHA256 signed requests", () => {
      const rawData = {
        user_id: "user_12345",
        algorithm: "HMAC-SHA256",
        issued_at: Math.floor(Date.now() / 1000),
      };

      const signedRequest = createSignedRequest(rawData, secret);
      const parsed = parseMetaSignedRequest(signedRequest, secret);

      expect(parsed).toBeDefined();
      expect(parsed?.user_id).toBe("user_12345");
    });

    it("Rejects tampered or maliciously forged signed requests", () => {
      const rawData = { user_id: "user_hacker", algorithm: "HMAC-SHA256" };
      const legitimate = createSignedRequest(rawData, secret);

      // Tamper with the payload string
      const [sig, payload] = legitimate.split(".");
      const tamperedPayload = Buffer.from(
        JSON.stringify({ user_id: "user_victim", algorithm: "HMAC-SHA256" })
      ).toString("base64url");
      const tamperedRequest = `${sig}.${tamperedPayload}`;

      const parsed = parseMetaSignedRequest(tamperedRequest, secret);
      expect(parsed).toBeNull(); // Must fail HMAC verification!
    });

    it("Rejects signed requests signed with incorrect app secret", () => {
      const rawData = { user_id: "user_12345", algorithm: "HMAC-SHA256" };
      const signedWithWrongSecret = createSignedRequest(rawData, "wrong_secret");

      const parsed = parseMetaSignedRequest(signedWithWrongSecret, secret);
      expect(parsed).toBeNull();
    });
  });
});
