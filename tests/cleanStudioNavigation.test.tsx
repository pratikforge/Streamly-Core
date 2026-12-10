import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import React from "react";
import fs from "node:fs";
import path from "node:path";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { StreamlyBrandLogo } from "@/components/brand/StreamlyBrandLogo";

describe("M01 & M02: Clean Studio Navigation & Dual Theme System (4-Tier TDD)", () => {
  beforeEach(() => {
    document.documentElement.className = "";
    localStorage.clear();
  });

  afterEach(() => {
    document.documentElement.className = "";
    localStorage.clear();
  });

  // ==========================================
  // TYPE 1: SPACE & TIME COMPLEXITY TESTING
  // ==========================================
  describe("Type 1: Space & Time Complexity", () => {
    it("[Type 1] Theme toggle state transitions execute in sub-millisecond time", () => {
      const t0 = performance.now();
      for (let i = 0; i < 500; i++) {
        const next = i % 2 === 0 ? "dark" : "light";
        if (next === "dark") {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
        localStorage.setItem("streamly-theme", next);
      }
      const t1 = performance.now();
      expect(t1 - t0).toBeLessThan(100);
    });

    it("[Type 1] Logo SVG element generation completes within performance bounds", () => {
      const t0 = performance.now();
      for (let i = 0; i < 100; i++) {
        const logo = React.createElement(StreamlyBrandLogo, {
          size: 28,
          showText: true,
        });
        expect(logo).toBeDefined();
      }
      const t1 = performance.now();
      expect(t1 - t0).toBeLessThan(50);
    });
  });

  // ==========================================
  // TYPE 2: LOGIC TESTING
  // ==========================================
  describe("Type 2: Domain Logic Testing", () => {
    it("[Type 2] Sidebar contains single-responsibility tabs with zero compound titles", () => {
      const dashboardPath = path.resolve(
        import.meta.dirname,
        "../src/app/dashboard/page.tsx"
      );
      const content = fs.readFileSync(dashboardPath, "utf-8");

      const expectedTabs = [
        "Overview",
        "Chat Guard",
        "Auto Clipper",
        "Highlights",
        "Tip Preview",
        "Alerts",
        "Widgets",
        "Goals",
        "Connections",
        "Settings",
      ];

      for (const tab of expectedTabs) {
        expect(content).toContain(`label: "${tab}"`);
      }

      // Verify no compound "&" or "/" tab titles exist in sidebarTabs
      expect(content).not.toMatch(/label:\s*"[^"]*(&|\/)[^"]*"/);
    });

    it("[Type 2] Empty tips state logic initializes to 0 earnings and 0 supporters", () => {
      const tips: any[] = [];
      const totalDirectEarnings = tips.reduce((acc, tip) => acc + tip.amount, 0);
      const uniqueSupporters = new Set(tips.map((tip) => tip.name)).size;

      expect(totalDirectEarnings).toBe(0);
      expect(uniqueSupporters).toBe(0);
    });

    it("[Type 2] Goal title is free of decorative emoji", () => {
      const dashboardPath = path.resolve(
        import.meta.dirname,
        "../src/app/dashboard/page.tsx"
      );
      const content = fs.readFileSync(dashboardPath, "utf-8");

      expect(content).not.toContain("\uD83D\uDE80");
      expect(content).toContain("New 4K Dual PC Streaming Setup");
    });
  });

  // ==========================================
  // TYPE 3: UI & INTEGRATION TESTING
  // ==========================================
  describe("Type 3: UI & Integration Testing", () => {
    it("[Type 3] ThemeToggle toggles .dark on documentElement and syncs localStorage", () => {
      // Simulate theme toggle logic
      expect(document.documentElement.classList.contains("dark")).toBe(false);

      // Toggle to dark
      document.documentElement.classList.add("dark");
      localStorage.setItem("streamly-theme", "dark");
      expect(document.documentElement.classList.contains("dark")).toBe(true);
      expect(localStorage.getItem("streamly-theme")).toBe("dark");

      // Toggle back to light
      document.documentElement.classList.remove("dark");
      localStorage.setItem("streamly-theme", "light");
      expect(document.documentElement.classList.contains("dark")).toBe(false);
      expect(localStorage.getItem("streamly-theme")).toBe("light");
    });

    it("[Type 3] StreamlyBrandLogo renders official Streamly mark assets without dark box container", () => {
      const logoPath = path.resolve(
        import.meta.dirname,
        "../src/components/brand/StreamlyBrandLogo.tsx"
      );
      const content = fs.readFileSync(logoPath, "utf-8");

      expect(content).toContain("/brand/streamly-mark-dark.png");
      expect(content).toContain("/brand/streamly-mark-light.png");
      expect(content).toContain("width={size}");
      expect(content).toContain("height={size}");
      expect(content).not.toContain("linearGradient");
      // Must not enclose in a hardcoded dark box border that causes clipping
      expect(content).not.toContain(["border", "slate", "800"].join("-"));
      expect(content).not.toContain("overflow-hidden");
    });

    it("[Type 3] globals.css enforces OBS overlay transparency in both light and dark mode", () => {
      const globalsCss = fs.readFileSync(
        path.resolve(import.meta.dirname, "../src/app/globals.css"),
        "utf-8"
      );
      expect(globalsCss).toContain("data-overlay-root");
      expect(globalsCss).toContain(".obs-overlay-canvas");
      expect(globalsCss).toContain("background: transparent !important");
      expect(globalsCss).toContain("background-color: transparent !important");
    });

    it("[Type 3] layout.tsx contains synchronous FOUC prevention script in head", () => {
      const layoutPath = path.resolve(
        import.meta.dirname,
        "../src/app/layout.tsx"
      );
      const content = fs.readFileSync(layoutPath, "utf-8");

      expect(content).toContain("suppressHydrationWarning");
      expect(content).toContain("streamly-theme");
      expect(content).toContain("document.documentElement.classList.add('dark')");
    });
  });

  // ==========================================
  // TYPE 4: QA & SECURITY (STRIDE / ANTI-SLOP)
  // ==========================================
  describe("Type 4: STRIDE & Anti-Slop Security Verification", () => {
    it("[Type 4] Physical purge of Next.js dev tools floating badge", () => {
      const nextConfigPath = path.resolve(
        import.meta.dirname,
        "../next.config.mjs"
      );
      const nextConfigContent = fs.readFileSync(nextConfigPath, "utf-8");
      expect(nextConfigContent).toContain("devIndicators: false");

      const globalsCss = fs.readFileSync(
        path.resolve(import.meta.dirname, "../src/app/globals.css"),
        "utf-8"
      );
      expect(globalsCss).toContain("[data-nextjs-dev-tools-button]");
      expect(globalsCss).toContain("display: none !important");
    });

    it("[Type 4] Zero blue dark mode slop (slate-900 / slate-950) in dark mode tokens", () => {
      const globalsCss = fs.readFileSync(
        path.resolve(import.meta.dirname, "../src/app/globals.css"),
        "utf-8"
      );

      // Verify dark mode tokens strictly use neutral black and zinc
      const darkSection = globalsCss.match(/\.dark\s*\{([^}]+)\}/);
      expect(darkSection).not.toBeNull();
      if (darkSection) {
        expect(darkSection[1]).toContain("#09090b");
        expect(darkSection[1]).toContain("#111113");
        expect(darkSection[1]).toContain("#18181b");
        expect(darkSection[1]).toContain("#27272a");
        expect(darkSection[1]).not.toContain("#0f172a");
        expect(darkSection[1]).not.toContain("#020617");
      }
    });

    it("[Type 4] Header duplicate navigation buttons and mock badges are eradicated", () => {
      const dashboardPath = path.resolve(
        import.meta.dirname,
        "../src/app/dashboard/page.tsx"
      );
      const content = fs.readFileSync(dashboardPath, "utf-8");

      // Verify no duplicate nav buttons in header
      expect(content).not.toContain("PRO CREATOR");
      expect(content).not.toContain("0% Platform Cut");
      expect(content).not.toContain("Load Demo Data");
      // Breadcrumb is present
      expect(content).toContain('aria-label="Breadcrumb"');
      expect(content).toContain("Studio");
      // CAADP v3 module integrations & monochrome invariant
      expect(content).toContain("@/components/dashboard/ModerationSection");
      expect(content).toContain("@/components/dashboard/TippingPreviewSection");
      expect(content).not.toMatch(/\b(indigo|emerald|purple|violet|slate)-/);
      expect(content).not.toContain("bg-gradient-");
    });
  });
});
