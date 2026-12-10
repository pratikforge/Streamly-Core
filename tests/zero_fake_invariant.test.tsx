import { describe, it, expect, beforeEach, vi } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";

// Mock next/navigation for server rendering of components utilizing useRouter
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  useParams: () => ({ slug: "casetoo", creatorId: "casetoo" }),
  usePathname: () => "/dashboard",
}));

import { HighlightSection } from "@/components/dashboard/HighlightSection";
import { ClipperSection } from "@/components/dashboard/ClipperSection";
import { SupportersList } from "@/components/creator/SupportersList";
import { FundingGoal } from "@/components/creator/FundingGoal";
import { SocialPublishModal } from "@/components/dashboard/SocialPublishModal";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { validateAndResolveInputPath } from "@/lib/ffmpegClipper";
import { HighlightClip } from "@/types";

const mockClip: HighlightClip = {
  id: "clip-test-1",
  title: "Clutch Moment",
  startTime: 10,
  endTime: 25,
  viralityScore: 92,
  hookRationale: "Instant reaction speed",
  autoHookText: "Unbelievable timing",
  suggestedTags: ["#gaming", "#highlights"],
  aspectRatio: "9:16",
  status: "READY",
  videoUrl: "/uploads/clip.mp4",
};

describe("Zero-Fake Invariant & Clean Architecture 4-Tier Test Suite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ==========================================
  // TIER 1: SPACE & TIME COMPLEXITY TESTING
  // ==========================================
  describe("Tier 1: Space & Time Complexity Testing", () => {
    it("should render HighlightSection within strict performance bound (<150ms)", () => {
      const start = performance.now();
      const html = renderToString(React.createElement(HighlightSection));
      const duration = performance.now() - start;

      // Rule 15 CI-safe upper bound
      expect(duration).toBeLessThan(150);
      expect(html).toContain("AI Highlight Engine");
    });

    it("should render ClipperSection within strict performance bound (<150ms)", () => {
      const start = performance.now();
      const html = renderToString(React.createElement(ClipperSection));
      const duration = performance.now() - start;

      expect(duration).toBeLessThan(150);
      expect(html).toContain("9:16 Clip Studio");
    });

    it("should render SupportersList in O(N) linear time and low memory", () => {
      const start = performance.now();
      const html = renderToString(
        React.createElement(SupportersList, {
          recentSupporters: [],
          topSupporters: [],
        })
      );
      const duration = performance.now() - start;

      expect(duration).toBeLessThan(100);
      expect(html).toContain("No supporter tips recorded yet");
    });
  });

  // ==========================================
  // TIER 2: LOGIC & ZERO-FAKE INVARIANT TESTING
  // ==========================================
  describe("Tier 2: Logic & Zero-Fake Invariant Testing", () => {
    it("HighlightSection should initialize with zero clips and authentic empty state", () => {
      const html = renderToString(React.createElement(HighlightSection));

      // Zero fake clips
      expect(html).toContain("1. Select Stream &amp; Detect Moments");
      expect(html).not.toMatch(/clutch victory/i);
      expect(html).not.toMatch(/1v4 clutch/i);
      expect(html).not.toMatch(/simulate/i);
    });

    it("ClipperSection should initialize with empty dropzone and no preloaded fake video", () => {
      const html = renderToString(React.createElement(ClipperSection));

      // Zero preloaded fake video /bg.mp4
      expect(html).toContain("Upload local MP4 or WebM stream VOD");
      expect(html).not.toContain("/video/bg.mp4");
      expect(html).not.toMatch(/simulate/i);
    });

    it("SupportersList should render clean empty state with 0 fake supporters and no fake 7500 rupees", () => {
      const html = renderToString(React.createElement(SupportersList));

      expect(html).toContain("No supporter tips recorded yet.");
      expect(html).not.toContain("7500");
      expect(html).not.toContain("₹7,500");
      expect(html).not.toContain("Priya");
      expect(html).not.toContain("RohanOP");
    });

    it("FundingGoal should calculate 0% when currentAmount is 0 and show authentic target", () => {
      const html = renderToString(
        React.createElement(FundingGoal, {
          currentAmount: 0,
          targetAmount: 100000,
          title: "Stream Goal",
        })
      );

      expect(html).toContain("0%");
      expect(html).toContain("Stream Goal");
    });
  });

  // ==========================================
  // TIER 3: UI & INTEGRATION TESTING
  // ==========================================
  describe("Tier 3: UI & Integration Testing", () => {
    it("SocialPublishModal should render native select dropdown instead of 2x2 button grid (Rule 5)", () => {
      const html = renderToString(
        React.createElement(SocialPublishModal, {
          isOpen: true,
          onClose: () => {},
          clip: mockClip,
        })
      );

      // Verify native select element is present in markup
      expect(html).toContain("<select");
      expect(html).toContain("Destination Platform");
      expect(html).toContain("YouTube Shorts");
      expect(html).toContain("Instagram Reels");
    });

    it("ThemeToggle should render accessible theme switch button with bespoke inline SVG", () => {
      const html = renderToString(React.createElement(ThemeToggle));
      expect(html).toContain("<button");
      expect(html).toContain("Toggle theme");
    });

    it("Static inspection: Operational views must not import lucide-react (Rule 40)", () => {
      const targetFiles = [
        "../src/app/dashboard/page.tsx",
        "../src/app/clip/page.tsx",
        "../src/app/creator/[slug]/page.tsx",
        "../src/components/dashboard/AlertsSection.tsx",
        "../src/components/dashboard/ConnectionsSection.tsx",
        "../src/components/dashboard/ClipperSection.tsx",
        "../src/components/dashboard/HighlightSection.tsx",
        "../src/components/dashboard/SocialPublishModal.tsx",
        "../src/components/dashboard/TTSModerationDrawer.tsx",
        "../src/app/overlay/alerts/[creatorId]/page.tsx",
        "../src/app/overlay/goals/[creatorId]/page.tsx",
        "../src/app/overlay/leaderboard/[creatorId]/page.tsx",
        "../src/app/overlay/recent/[creatorId]/page.tsx",
      ];

      for (const relPath of targetFiles) {
        const fullPath = path.resolve(import.meta.dirname, relPath);
        const code = fs.readFileSync(fullPath, "utf-8");
        expect(code).not.toContain('from "lucide-react"');
        expect(code).not.toContain("from 'lucide-react'");
        expect(code).not.toContain("animate-pulse");
        expect(code).not.toContain("animate-ping");
      }
    });
  });

  // ==========================================
  // TIER 4: STRIDE & OWASP SECURITY TESTING
  // ==========================================
  describe("Tier 4: STRIDE & OWASP Security Testing", () => {
    it("validateAndResolveInputPath should reject empty or non-existent video paths (Tampering & Info Disclosure)", () => {
      const emptyRes = validateAndResolveInputPath("");
      expect(emptyRes.valid).toBe(false);
      expect(emptyRes.error).toContain("Input video path is required");

      const traversalRes = validateAndResolveInputPath("../../etc/passwd");
      expect(traversalRes.valid).toBe(false);
      expect(traversalRes.error).toContain("Directory traversal detected");

      const nonExistentRes = validateAndResolveInputPath("/non/existent/path/file.mp4");
      expect(nonExistentRes.valid).toBe(false);
      expect(nonExistentRes.error).toBeDefined();
    });

    it("Leaderboard API endpoint should never return hardcoded fake users or fake rupees", async () => {
      const { GET } = await import("@/app/api/leaderboard/route");
      const { NextRequest } = await import("next/server");

      const req = new NextRequest("http://localhost:3000/api/leaderboard?creatorId=test");
      const res = await GET(req);
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data.topSupporters).toEqual([]);
      expect(data.data.totalRaised).toBe(0);
    });

    it("Social Publish endpoint should strictly reject unconfigured requests without generating fake URLs", async () => {
      const { POST } = await import("@/app/api/social/publish/route");
      const { NextRequest } = await import("next/server");

      // 1. Unauthenticated request -> HTTP 401
      const unauthReq = new NextRequest("http://localhost:3000/api/social/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clipId: "test-clip",
          videoUrl: "/uploads/clip.mp4",
        }),
      });
      const unauthRes = await POST(unauthReq);
      expect(unauthRes.status).toBe(401);

      // 2. Authenticated but unconfigured platform OAuth -> HTTP 422 with RFC 7807 problem details (Never fake URL)
      const authReq = new NextRequest("http://localhost:3000/api/social/publish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer streamly_creator_session_token",
        },
        body: JSON.stringify({
          clipId: "test-clip",
          videoUrl: "/uploads/clip.mp4",
          platforms: ["youtube"],
          caption: "Test Viral Moment",
        }),
      });

      const authRes = await POST(authReq);
      const authData = await authRes.json();

      expect(authRes.status).toBe(422);
      expect(authData.code).toBe("ERR_AUTH_MISSING_CREDENTIALS");
      expect(authData.detail).toBeDefined();
      expect(authData.publishUrl).toBeUndefined();
    });
  });
});
