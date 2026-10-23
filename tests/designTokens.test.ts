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

describe("M01: Streamly Light Studio Design Tokens & Invariants", () => {
  // Type 1: Complexity & Latency
  it("[Type 1] Contrast calculation executes in sub-millisecond time", () => {
    const t0 = performance.now();
    for (let i = 0; i < 1000; i++) {
      contrastRatio("#ffffff", "#0f172a");
    }
    const t1 = performance.now();
    expect(t1 - t0).toBeLessThan(50);
  });

  // Type 2: Mathematical WCAG Contrast Ratios
  it("[Type 2] Primary text (#0f172a on #ffffff) passes WCAG AAA (>= 14:1)", () => {
    const ratio = contrastRatio("#ffffff", "#0f172a");
    expect(ratio).toBeGreaterThanOrEqual(14.0);
  });

  it("[Type 2] Secondary text (#475569 on #ffffff) passes WCAG AA (>= 7:1)", () => {
    const ratio = contrastRatio("#ffffff", "#475569");
    expect(ratio).toBeGreaterThanOrEqual(7.0);
  });

  // Type 3: OBS Stream Overlay Transparency Integration
  it("[Type 3] globals.css contains mandatory OBS overlay transparency rule", () => {
    const globalsCss = fs.readFileSync(
      path.resolve(import.meta.dirname, "../src/app/globals.css"),
      "utf-8"
    );
    expect(globalsCss).toContain("data-overlay-root");
    expect(globalsCss).toContain("background: transparent !important");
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
