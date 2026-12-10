import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((val) => {
    const s = val / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrastRatio(hex1: string, hex2: string): number {
  const [r1, g1, b1] = hexToRgb(hex1);
  const [r2, g2, b2] = hexToRgb(hex2);
  const l1 = relativeLuminance(r1, g1, b1);
  const l2 = relativeLuminance(r2, g2, b2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe("M01: Streamly Monochrome Obsidian & Pure-White Design Tokens (DESIGN.md)", () => {
  // Type 1: Complexity & Latency
  it("[Type 1] Contrast calculation executes in sub-millisecond time", () => {
    const t0 = performance.now();
    for (let i = 0; i < 1000; i++) {
      contrastRatio("#ffffff", "#09090b");
    }
    const t1 = performance.now();
    expect(t1 - t0).toBeLessThan(50);
  });

  // Type 2: Mathematical WCAG Contrast Ratios
  it("[Type 2] Light primary text (#09090b on #ffffff) passes WCAG AAA (>= 14:1)", () => {
    const ratio = contrastRatio("#ffffff", "#09090b");
    expect(ratio).toBeGreaterThanOrEqual(14.0);
  });

  it("[Type 2] Light secondary text (#52525b on #ffffff) passes WCAG AA (>= 7:1)", () => {
    const ratio = contrastRatio("#ffffff", "#52525b");
    expect(ratio).toBeGreaterThanOrEqual(7.0);
  });

  it("[Type 2] Dark primary text (#ffffff on #09090b) passes WCAG AAA (>= 14:1)", () => {
    const ratio = contrastRatio("#09090b", "#ffffff");
    expect(ratio).toBeGreaterThanOrEqual(14.0);
  });

  it("[Type 2] Dark secondary text (#a1a1aa on #18181b) passes WCAG AA (>= 4.5:1)", () => {
    const ratio = contrastRatio("#18181b", "#a1a1aa");
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  // Type 3: OBS Stream Overlay Transparency & Monochrome CSS Purge
  it("[Type 3] globals.css, dashboard.css, and streamly.css enforce OBS overlay transparency and zero gradients", () => {
    for (const relPath of ["../src/app/globals.css", "../src/app/dashboard.css", "../src/app/streamly.css"]) {
      const css = fs.readFileSync(path.resolve(import.meta.dirname, relPath), "utf-8");
      expect(css).toContain("data-overlay-root");
      expect(css).toContain(".obs-overlay-canvas");
      expect(css).toContain("background: transparent !important");
      expect(css).not.toContain("linear-gradient");
      expect(css).not.toContain("radial-gradient");
      expect(css).not.toContain("#4f46e5");
      expect(css).not.toContain("#059669");
    }
  });

  // Type 4: STRIDE Security Check
  it("[Type 4] CSS assets do not include insecure http:// external resources", () => {
    const globalsCss = fs.readFileSync(
      path.resolve(import.meta.dirname, "../src/app/globals.css"),
      "utf-8"
    );
    // Disallow unencrypted http:// imports
    const insecureHttpMatches = globalsCss.match(/@import\s+url\(['"]http:\/\//gi);
    expect(insecureHttpMatches).toBeNull();
  });
});
