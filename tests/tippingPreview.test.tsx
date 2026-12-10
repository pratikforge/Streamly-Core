import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  useParams: () => ({ slug: "casetoo" }),
  usePathname: () => "/creator/casetoo",
}));

import { TippingPreviewSection } from "@/components/dashboard/TippingPreviewSection";
import { TipCard } from "@/components/creator/TipCard";
import { LiveChat } from "@/components/creator/LiveChat";
import { SupportersList } from "@/components/creator/SupportersList";
import { FundingGoal } from "@/components/creator/FundingGoal";
import { CreatorHero } from "@/components/creator/CreatorHero";

const OWNED_FILES = [
  "src/components/dashboard/TippingPreviewSection.tsx",
  "src/app/creator/[slug]/page.tsx",
  "src/app/creator/[slug]/layout.tsx",
  "src/app/creator/[slug]/about/page.tsx",
  "src/components/creator/CreatorHero.tsx",
  "src/components/creator/CreatorStats.tsx",
  "src/components/creator/FundingGoal.tsx",
  "src/components/creator/TipCard.tsx",
  "src/components/creator/LiveChat.tsx",
  "src/components/creator/SupportersList.tsx",
  "src/components/creator/TrustIndicators.tsx",
  "src/components/creator/QRPaymentModal.tsx",
  "src/components/creator/Navbar.tsx",
  "src/components/creator/AboutBioCard.tsx",
  "src/components/creator/ContentGamesCard.tsx",
  "src/components/creator/MySetupCard.tsx",
  "src/components/creator/MySocialsCard.tsx",
  "src/components/creator/WhatIDoCard.tsx",
];

describe("CAADP Tipping Preview & Monochrome Creator Pages (4-Tier TDD)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ==========================================================================
  // TIER 1: Space & Time Complexity
  // ==========================================================================
  describe("Tier 1: Space & Time Complexity", () => {
    it("renders TippingPreviewSection within 150ms", () => {
      const start = performance.now();
      const html = renderToString(
        createElement(TippingPreviewSection, {
          config: {
            creatorSlug: "casetoo",
            creatorName: "Casetoo",
            upiVpa: "casetoo@okhdfcbank",
            moderationMode: "balanced",
          },
        })
      );
      const elapsed = performance.now() - start;
      expect(elapsed).toBeLessThan(150);
      expect(html).toContain("Audience Tipping Preview");
    });

    it("renders creator core components within 100ms", () => {
      const start = performance.now();
      renderToString(createElement(CreatorHero, { creatorName: "Casetoo" }));
      renderToString(createElement(FundingGoal, { title: "Stream Goal", currentAmount: 0, targetAmount: 100000 }));
      renderToString(createElement(SupportersList, { recentSupporters: [], topSupporters: [] }));
      renderToString(createElement(LiveChat, { creatorSlug: "casetoo" }));
      const elapsed = performance.now() - start;
      expect(elapsed).toBeLessThan(100);
    });
  });

  // ==========================================================================
  // TIER 2: Logic, Viewport Switching & Live Config Propagation
  // ==========================================================================
  describe("Tier 2: Logic & Live Config Propagation", () => {
    it("renders Desktop and Mobile (390px) viewport switcher, /tip/[slug] URL, and Open Audience Page link", () => {
      const html = renderToString(
        createElement(TippingPreviewSection, {
          config: {
            creatorSlug: "nova",
            creatorDisplayName: "NovaLive",
            creatorUpiVpa: "nova@okaxis",
            goalTitle: "Studio Mic Upgrade",
            goalTarget: 50000,
            goalCurrent: 12000,
          },
        })
      );

      expect(html).toContain("Desktop");
      expect(html).toContain("Mobile (390px)");
      expect(html).toContain("/tip/nova");
      expect(html).toContain("Open Audience Page");
      expect(html).toContain("/creator/nova");
      expect(html).toContain("NovaLive");
      expect(html).toContain("Studio Mic Upgrade");
      expect(html).toContain("nova@okaxis");
      expect(html).toContain('data-viewport="desktop"');
    });

    it("enforces Zero-Fake Invariant in SupportersList and LiveChat", () => {
      const supportersHtml = renderToString(
        createElement(SupportersList, { recentSupporters: [], topSupporters: [] })
      );
      const chatHtml = renderToString(createElement(LiveChat, { creatorSlug: "casetoo" }));

      expect(supportersHtml).toContain("No supporter tips recorded yet");
      expect(chatHtml).toContain("No live chat messages yet");
    });
  });

  // ==========================================================================
  // TIER 3: Integration (Moderation & Tipping Intent Wiring)
  // ==========================================================================
  describe("Tier 3: Integration Wiring", () => {
    it("wires TipCard and LiveChat to POST /api/moderation with censoring and blocking", () => {
      const tipCardSrc = fs.readFileSync(
        path.resolve(import.meta.dirname, "../src/components/creator/TipCard.tsx"),
        "utf-8"
      );
      const liveChatSrc = fs.readFileSync(
        path.resolve(import.meta.dirname, "../src/components/creator/LiveChat.tsx"),
        "utf-8"
      );

      expect(tipCardSrc).toContain("/api/moderation");
      expect(tipCardSrc).toContain('source: "tip_message"');
      expect(tipCardSrc).toContain('action === "block"');
      expect(tipCardSrc).toContain('action === "censor"');

      expect(liveChatSrc).toContain("/api/moderation");
      expect(liveChatSrc).toContain('source: "chat"');
      expect(liveChatSrc).toContain('action === "block"');
      expect(liveChatSrc).toContain('action === "censor"');
    });

    it("wires TippingPreviewSection to POST /api/tipping/create-intent and QRPaymentModal", () => {
      const previewSrc = fs.readFileSync(
        path.resolve(import.meta.dirname, "../src/components/dashboard/TippingPreviewSection.tsx"),
        "utf-8"
      );

      expect(previewSrc).toContain("/api/tipping/create-intent");
      expect(previewSrc).toContain("QRPaymentModal");
      expect(previewSrc).toContain("w-[390px]");
    });

    it("TipCard renders Chat Guard active indicator when moderationEnabled is true", () => {
      const html = renderToString(
        createElement(TipCard, {
          creatorName: "Casetoo",
          selectedAmount: 199,
          customAmount: "",
          donorName: "",
          isAnonymous: false,
          message: "",
          isProcessing: false,
          moderationEnabled: true,
          onSelectPreset: vi.fn(),
          onCustomAmountChange: vi.fn(),
          onDonorNameChange: vi.fn(),
          onAnonymousChange: vi.fn(),
          onMessageChange: vi.fn(),
          onSubmit: vi.fn(),
        })
      );

      expect(html).toContain("Chat Guard Active");
      expect(html).toContain("Generate QR Code");
    });
  });

  // ==========================================================================
  // TIER 4: Security & Monochrome Anti-Slop Checks
  // ==========================================================================
  describe("Tier 4: Monochrome Anti-Slop & Security Invariants", () => {
    it("enforces zero lucide-react, zero gradients, zero animate-pulse/ping, and zero chromatic colors across all owned files", () => {
      const forbiddenPatterns: { name: string; regex: RegExp }[] = [
        { name: "lucide-react import", regex: /from\s+["']lucide-react["']/ },
        { name: "CSS gradient", regex: /bg-gradient-|linear-gradient|radial-gradient|<linearGradient/i },
        { name: "pulsing dot", regex: /animate-pulse|animate-ping/ },
        { name: "chromatic Tailwind class", regex: /\b(bg|text|border)-(indigo|purple|violet|blue|emerald|green|teal|amber|yellow|orange|rose|slate)-\d+/ },
        { name: "legacy purple/cream hex", regex: /#(6D3DF5|4B24B8|08070D|FAFAF9|f8fafc|eef2ff|1e1b4b|ecfdf5|fffbeb)/i },
        { name: "unused default React import", regex: /^import React from ["']react["'];/m },
        { name: "em dash", regex: /\u2014/ },
      ];

      for (const relPath of OWNED_FILES) {
        const fullPath = path.resolve(import.meta.dirname, "..", relPath);
        const content = fs.readFileSync(fullPath, "utf-8");

        for (const rule of forbiddenPatterns) {
          expect(
            rule.regex.test(content),
            `${relPath} violated rule: ${rule.name}`
          ).toBe(false);
        }
      }
    });
  });
});
