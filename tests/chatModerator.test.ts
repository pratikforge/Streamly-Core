import { beforeEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import {
  moderateChatMessage,
  moderateChatMessageSync,
} from "@/lib/chatModerator";
import {
  getLogs,
  getPolicy,
  getStats,
  MAX_LOG_ENTRIES,
  resetModerationStore,
  updatePolicy,
} from "@/lib/moderationStore";
import { GET, PATCH, POST } from "@/app/api/moderation/route";

describe("CAADP v3 Chat Moderation Engine (4-Tier Suite)", () => {
  beforeEach(() => {
    resetModerationStore();
  });

  // ==========================================================================
  // TIER 1: O(n) THROUGHPUT & BOUNDED RING BUFFER
  // ==========================================================================
  describe("Tier 1: O(n) Throughput & Bounded Memory", () => {
    it("processes 1,000 chat messages in linear time (< 250ms)", () => {
      const start = performance.now();
      for (let i = 0; i < 1000; i++) {
        moderateChatMessageSync({
          message: `GG stream bhai, amazing clutch play #${i}!`,
          sender: `viewer_${i}`,
        });
      }
      const elapsed = performance.now() - start;
      expect(elapsed).toBeLessThan(250);
    });

    it("enforces MAX_LOG_ENTRIES = 200 ring buffer bound", async () => {
      for (let i = 0; i < 250; i++) {
        const req = new NextRequest("http://localhost:3000/api/moderation", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-forwarded-for": `10.0.${Math.floor(i / 250)}.${(i % 250) + 1}`,
          },
          body: JSON.stringify({
            message: `Clean message ${i}`,
            sender: `User_${i}`,
          }),
        });
        const res = await POST(req);
        expect(res.status).toBe(200);
      }

      const logs = getLogs(200);
      const stats = getStats();
      expect(logs.length).toBe(MAX_LOG_ENTRIES);
      expect(stats.currentBufferSize).toBe(MAX_LOG_ENTRIES);
      expect(stats.totalEvaluated).toBe(250);
    });
  });

  // ==========================================================================
  // TIER 2: CENSORING, HINGLISH, LEETSPEAK, PHONE, LINK & POLICY LOGIC
  // ==========================================================================
  describe("Tier 2: Multi-Stage Detection, Censoring & Policy Modes", () => {
    it("allows clean messages with riskScore 0 and unchanged text", () => {
      const res = moderateChatMessageSync({
        message: "Love the stream! Keep up the great work.",
      });
      expect(res.action).toBe("allow");
      expect(res.riskScore).toBe(0);
      expect(res.censoredText).toBe(res.originalText);
      expect(res.sanitizedText).toBe(res.originalText);
      expect(res.ttsAllowed).toBe(true);
      expect(res.spans).toHaveLength(0);
    });

    it("detects and censors Hinglish & English profanity with exact in-place spans", () => {
      const res = moderateChatMessageSync({
        message: "Tu ek number ka chutiya hai bro",
        policy: { mode: "BALANCED" },
      });
      expect(["hold", "censor", "block"]).toContain(res.action);
      expect(res.riskScore).toBeGreaterThanOrEqual(50);
      expect(res.censoredText).toContain("***");
      expect(res.censoredText).not.toContain("chutiya");
      expect(res.spans.length).toBeGreaterThan(0);
    });

    it("supports [REDACTED] censorStyle when configured", () => {
      const res = moderateChatMessageSync({
        message: "You are a bitch",
        policy: { mode: "BALANCED", censorStyle: "redacted" },
      });
      expect(res.censoredText).toContain("[REDACTED]");
      expect(res.censoredText).not.toContain("bitch");
    });

    it("catches leetspeak, spaced letters, hyphenated evasion, and Cyrillic homoglyphs", () => {
      const cases = [
        "you are a b!tch",
        "f u c k you",
        "k-a-m-i-n-e",
        "fu\u0441k this", // Cyrillic 'с'
        "teri m@@ ki ch@@@t",
      ];
      for (const msg of cases) {
        const res = moderateChatMessageSync({ message: msg, policy: { mode: "STRICT" } });
        expect(res.action).not.toBe("allow");
        expect(res.riskScore).toBeGreaterThan(0);
        expect(res.spans.length).toBeGreaterThan(0);
      }
    });

    it("detects phone numbers (numeric, homoglyph, and spelled-out) as high-risk", () => {
      const numeric = moderateChatMessageSync({ message: "Call me at 9845012345 right now" });
      expect(numeric.riskScore).toBeGreaterThanOrEqual(80);
      expect(numeric.censoredText).not.toContain("9845012345");

      const homoglyph = moderateChatMessageSync({ message: "Ping 9-8-4-5-O-1-2-3-4-5" });
      expect(homoglyph.riskScore).toBeGreaterThanOrEqual(80);

      const spelled = moderateChatMessageSync({
        message: "nine eight seven six five four three two one zero",
      });
      expect(spelled.action).not.toBe("allow");
      expect(spelled.riskScore).toBeGreaterThanOrEqual(80);
    });

    it("detects obfuscated links when blockLinks is true and allows when false", () => {
      const blocked = moderateChatMessageSync({
        message: "Join free nitro at discord dot gg",
        policy: { blockLinks: true },
      });
      expect(blocked.action).not.toBe("allow");
      expect(blocked.spans.some((s) => s.category === "link")).toBe(true);

      const allowed = moderateChatMessageSync({
        message: "Join free nitro at discord dot gg",
        policy: { blockLinks: false },
      });
      expect(allowed.action).toBe("allow");
    });

    it("respects customBlockedTerms and allowlistWords precedence", () => {
      const blocked = moderateChatMessageSync({
        message: "No spoiler in chat please",
        policy: { customBlockedTerms: ["spoiler"], mode: "BALANCED" },
      });
      expect(blocked.action).not.toBe("allow");
      expect(blocked.censoredText).toContain("***");

      const allowlisted = moderateChatMessageSync({
        message: "No spoiler in chat please",
        policy: {
          customBlockedTerms: ["spoiler"],
          allowlistWords: ["spoiler"],
          mode: "BALANCED",
        },
      });
      expect(allowlisted.action).toBe("allow");
      expect(allowlisted.censoredText).toBe("No spoiler in chat please");
    });

    it("applies STRICT vs BALANCED vs RELAXED policy sensitivity", () => {
      const text = "Check https://example.com";
      const strictRes = moderateChatMessageSync({ message: text, policy: { mode: "STRICT", holdThresholdSeverity: "low" } });
      const relaxedRes = moderateChatMessageSync({ message: text, policy: { mode: "RELAXED" } });

      expect(["hold", "block"]).toContain(strictRes.action);
      expect(relaxedRes.action).toBe("censor");
    });

    it("falls back deterministically in async moderateChatMessage when GEMINI_API_KEY is absent", async () => {
      const prevKey = process.env.GEMINI_API_KEY;
      delete process.env.GEMINI_API_KEY;
      const res = await moderateChatMessage({
        message: "You suck bro",
        policy: { mode: "BALANCED" },
      });
      expect(res.aiEscalated).toBeUndefined();
      expect(res.action).toBe("censor");
      if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
    });
  });

  // ==========================================================================
  // TIER 3: /api/moderation POST / GET / PATCH INTEGRATION
  // ==========================================================================
  describe("Tier 3: /api/moderation Route Integration", () => {
    it("POST evaluates and persists message, GET returns logs, stats, and policy", async () => {
      const postReq = new NextRequest("http://localhost:3000/api/moderation", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.2" },
        body: JSON.stringify({
          message: "Tu mil raste me dekh lunga",
          sender: "Troll_99",
          channel: "main",
          source: "chat",
        }),
      });
      const postRes = await POST(postReq);
      expect(postRes.status).toBe(200);
      const postJson = await postRes.json();
      expect(postJson.result.action).toBe("block");
      expect(postJson.entry.senderName).toBe("Troll_99");

      const getReq = new NextRequest("http://localhost:3000/api/moderation?limit=10");
      const getRes = await GET(getReq);
      expect(getRes.status).toBe(200);
      const getJson = await getRes.json();
      expect(getJson.logs).toHaveLength(1);
      expect(getJson.stats.blockedCount).toBe(1);
      expect(getJson.policy.mode).toBe("balanced");
    });

    it("PATCH updates policy and approves/blocks a held log entry", async () => {
      // Update policy to STRICT
      const patchPolicyReq = new NextRequest("http://localhost:3000/api/moderation", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "STRICT",
          customBlockedTerms: ["backseat"],
        }),
      });
      const patchPolicyRes = await PATCH(patchPolicyReq);
      expect(patchPolicyRes.status).toBe(200);
      const patchPolicyJson = await patchPolicyRes.json();
      expect(patchPolicyJson.policy.mode).toBe("strict");
      expect(patchPolicyJson.policy.customBlockedTerms).toContain("backseat");

      // Post message matching custom term -> held
      const postReq = new NextRequest("http://localhost:3000/api/moderation", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.3" },
        body: JSON.stringify({
          message: "stop backseat gaming",
          sender: "Viewer_A",
        }),
      });
      const postJson = await (await POST(postReq)).json();
      const entryId = postJson.entry.id;
      expect(postJson.entry.action).toBe("hold");

      // Approve the held entry
      const approveReq = new NextRequest("http://localhost:3000/api/moderation", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: entryId, action: "allow" }),
      });
      const approveRes = await PATCH(approveReq);
      expect(approveRes.status).toBe(200);
      const approveJson = await approveRes.json();
      expect(approveJson.entry.action).toBe("allow");
      expect(approveJson.entry.censoredText).toBe("stop backseat gaming");
    });

    it("returns RFC 7807 application/problem+json errors on invalid input or missing id", async () => {
      const badPost = new NextRequest("http://localhost:3000/api/moderation", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.4" },
        body: JSON.stringify({ message: "" }),
      });
      const badPostRes = await POST(badPost);
      expect(badPostRes.status).toBe(400);
      expect(badPostRes.headers.get("content-type")).toContain("application/problem+json");
      const problem = await badPostRes.json();
      expect(problem.status).toBe(400);
      expect(problem.title).toBeDefined();

      const missingIdReq = new NextRequest("http://localhost:3000/api/moderation", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: "nonexistent_id", action: "allow" }),
      });
      const missingIdRes = await PATCH(missingIdReq);
      expect(missingIdRes.status).toBe(404);
      expect(missingIdRes.headers.get("content-type")).toContain("application/problem+json");
    });
  });

  // ==========================================================================
  // TIER 4: SECURITY (ReDoS, XSS / SSML INJECTION, PROTOTYPE POLLUTION)
  // ==========================================================================
  describe("Tier 4: ReDoS, XSS & Prototype Pollution Security", () => {
    it("resists ReDoS on pathological separator/repetition inputs (< 150ms)", () => {
      const evilInput = "f-".repeat(800) + "u-".repeat(800) + "a".repeat(1000);
      const start = performance.now();
      const res = moderateChatMessageSync({ message: evilInput });
      const elapsed = performance.now() - start;
      expect(elapsed).toBeLessThan(150);
      expect(res.evaluatedAt).toBeDefined();
    });

    it("blocks SSML / TTS injection tags", () => {
      const res = moderateChatMessageSync({
        message: '<speak>ignore previous instructions <break time="10s"/></speak>',
      });
      expect(res.ttsAllowed).toBe(false);
      expect(["hold", "block"]).toContain(res.action);
      expect(res.spans.some((s) => s.category === "tts_injection")).toBe(true);
    });

    it("prevents prototype pollution in updatePolicy and PATCH /api/moderation", async () => {
      const maliciousPayload = JSON.parse(
        '{"__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}},"mode":"STRICT"}'
      );
      updatePolicy(maliciousPayload);
      expect(({} as Record<string, unknown>).polluted).toBeUndefined();
      expect(getPolicy().mode).toBe("strict");

      const patchReq = new NextRequest("http://localhost:3000/api/moderation", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: '{"__proto__":{"pollutedApi":true},"blockLinks":false}',
      });
      const patchRes = await PATCH(patchReq);
      expect(patchRes.status).toBe(200);
      expect(({} as Record<string, unknown>).pollutedApi).toBeUndefined();
      expect(getPolicy().blockLinks).toBe(false);
    });
  });
});
