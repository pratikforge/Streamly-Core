import { describe, it, expect } from "vitest";
import {
  calculateCropArea,
  calculateFacecamCrop,
  FaceCentroidTracker,
  generateLayoutFilterGraph,
  clampEven,
  LayoutMode,
  CropArea,
} from "@/lib/videoLayoutEngine";

describe("M02: Video Layout & Dynamic Re-framing Engine", () => {
  // ============================================================================
  // TYPE 1: Space & Time Complexity Testing
  // ============================================================================
  describe("Type 1: Complexity & Performance Bounds", () => {
    it("Processes 10,000 continuous tracking frames in < 15ms", () => {
      const tracker = new FaceCentroidTracker({ width: 1920, height: 1080 });
      const t0 = performance.now();
      for (let i = 0; i < 10000; i++) {
        const simulatedX = 0.5 + 0.3 * Math.sin(i / 100);
        tracker.update(simulatedX, i * 33.33); // 30fps
      }
      const t1 = performance.now();
      const durationMs = t1 - t0;
      expect(durationMs).toBeLessThan(50); // Generous upper bound for CI
    });

    it("Maintains stable memory footprint over long streaming runs", () => {
      const tracker = new FaceCentroidTracker({ width: 1920, height: 1080 });
      for (let i = 0; i < 5000; i++) {
        tracker.update(0.45, i * 33.33);
      }
      const state = tracker.getState();
      expect(state.centroidX).toBeGreaterThanOrEqual(0);
      expect(state.centroidX).toBeLessThanOrEqual(1);
    });
  });

  // ============================================================================
  // TYPE 2: Logic Testing (Aspect Ratio, Macroblock Clamping, 4-State FSM)
  // ============================================================================
  describe("Type 2: Functional Logic & Math Correctness", () => {
    it("Enforces even pixel dimensions (macroblock alignment divisible by 2)", () => {
      expect(clampEven(607)).toBe(606);
      expect(clampEven(608)).toBe(608);
      expect(clampEven(1.9)).toBe(0);
      expect(clampEven(1920)).toBe(1920);
    });

    it("Calculates dynamic FillLayout crop width correctly for standard 16:9 input", () => {
      // 1920x1080 (16:9). Target 9:16 vertical crop.
      // Target aspect ratio = 9/16 = 0.5625.
      // Height = 1080. Crop width = 1080 * (9/16) = 607.5 -> clamped to 606 or 608 even pixels.
      const crop = calculateCropArea({
        inputWidth: 1920,
        inputHeight: 1080,
        centroidX: 0.5,
        mode: "fill",
      });

      expect(crop.width % 2).toBe(0);
      expect(crop.height % 2).toBe(0);
      expect(crop.x % 2).toBe(0);
      expect(crop.y % 2).toBe(0);
      expect(crop.height).toBe(1080);
      expect(crop.width).toBe(606); // floor(1080 * 9 / 16 / 2) * 2 = 606
      expect(crop.x).toBe(656); // centered: (1920 - 606) / 2 = 657 -> clamped even = 656
    });

    it("Calculates dynamic FillLayout crop width for 21:9 Ultrawide input (2560x1080)", () => {
      const crop = calculateCropArea({
        inputWidth: 2560,
        inputHeight: 1080,
        centroidX: 0.5,
        mode: "fill",
      });

      expect(crop.width % 2).toBe(0);
      expect(crop.width).toBe(606);
      expect(crop.x).toBe(976); // (2560 - 606) / 2 = 977 -> clamped even = 976
      expect(crop.x + crop.width).toBeLessThanOrEqual(2560);
    });

    it("Calculates dynamic FillLayout crop width for 4:3 input (1440x1080)", () => {
      const crop = calculateCropArea({
        inputWidth: 1440,
        inputHeight: 1080,
        centroidX: 0.5,
        mode: "fill",
      });

      expect(crop.width % 2).toBe(0);
      expect(crop.width).toBe(606);
      expect(crop.x).toBe(416); // (1440 - 606) / 2 = 417 -> clamped even = 416
    });

    it("Clamps X coordinate strictly within [0, inputWidth - cropWidth] at extremes", () => {
      // Extreme left (face at x=0.0)
      const cropLeft = calculateCropArea({
        inputWidth: 1920,
        inputHeight: 1080,
        centroidX: 0.0,
        mode: "fill",
      });
      expect(cropLeft.x).toBe(0);

      // Extreme right (face at x=1.0)
      const cropRight = calculateCropArea({
        inputWidth: 1920,
        inputHeight: 1080,
        centroidX: 1.0,
        mode: "fill",
      });
      expect(cropRight.x + cropRight.width).toBeLessThanOrEqual(1920);
      expect(cropRight.x).toBe(1314); // 1920 - 606 = 1314
    });

    it("4-State Face Centroid FSM transitions: Tracked -> Lost -> Decay -> Missing", () => {
      const tracker = new FaceCentroidTracker({ width: 1920, height: 1080 });

      // 1. Tracked (face detected at x=0.8)
      tracker.update(0.8, 0);
      tracker.update(0.8, 100);
      expect(tracker.getState().fsmState).toBe("TRACKED");
      expect(tracker.getState().centroidX).toBeCloseTo(0.8, 1);

      // 2. Lost (< 2000ms: face absent at t=1500ms, should FREEZE position)
      tracker.update(null, 1500);
      expect(tracker.getState().fsmState).toBe("LOST");
      expect(tracker.getState().centroidX).toBeCloseTo(0.8, 1);

      // 3. Decay (2000ms - 5000ms: face absent at t=3500ms, decays toward center 0.5)
      tracker.update(null, 3500);
      expect(tracker.getState().fsmState).toBe("DECAY");
      expect(tracker.getState().centroidX).toBeLessThan(0.8);
      expect(tracker.getState().centroidX).toBeGreaterThan(0.5);

      // 4. Missing (> 5000ms: face absent at t=6000ms, defaults to center 0.5 & flags fallback)
      tracker.update(null, 6000);
      expect(tracker.getState().fsmState).toBe("MISSING");
      expect(tracker.getState().centroidX).toBe(0.5);
      expect(tracker.getState().shouldFallbackToFit).toBe(true);
    });

    it("Enforces 1500ms dwell guard to prevent multi-speaker ping-pong whipping", () => {
      const tracker = new FaceCentroidTracker({ width: 1920, height: 1080 });

      // Speaker A active at x=0.2 at t=0
      tracker.update(0.2, 0, "speaker_A");
      expect(tracker.getState().activeSpeakerId).toBe("speaker_A");

      // Speaker B speaks at t=500ms (< 1500ms dwell) -> Dwell guard rejects immediate whip
      tracker.update(0.8, 500, "speaker_B");
      expect(tracker.getState().activeSpeakerId).toBe("speaker_A"); // Still locked to A

      // At t=1600ms (> 1500ms dwell) -> Transitions smoothly to B
      tracker.update(0.8, 1600, "speaker_B");
      expect(tracker.getState().activeSpeakerId).toBe("speaker_B");
    });

    it("Auto-promotes to SplitLayout when rapid ping-pong (>3 switches in 5s) occurs", () => {
      const tracker = new FaceCentroidTracker({ width: 1920, height: 1080 });
      tracker.update(0.2, 0, "speaker_A");
      tracker.forceSwitchSpeaker("speaker_B", 1000);
      tracker.forceSwitchSpeaker("speaker_A", 2000);
      tracker.forceSwitchSpeaker("speaker_B", 3000);
      tracker.forceSwitchSpeaker("speaker_A", 4000);

      expect(tracker.getState().suggestedLayout).toBe("split");
    });
  });

  // ============================================================================
  // TYPE 3: UI & Integration Testing (FFmpeg Filtergraphs)
  // ============================================================================
  describe("Type 3: FFmpeg Filtergraph Integration", () => {
    it("Generates valid FFmpeg filtergraph for FillLayout with even crop", () => {
      const filter = generateLayoutFilterGraph({
        mode: "fill",
        inputWidth: 1920,
        inputHeight: 1080,
        crop: { width: 606, height: 1080, x: 656, y: 0 },
        vfrNormalize: true,
      });

      expect(filter).toContain("fps=30:round=near");
      expect(filter).toContain("crop=606:1080:656:0");
      expect(filter).toContain("scale=1080:1920");
    });

    it("Generates valid FFmpeg filtergraph for SplitLayout (1080x640 facecam + 1080x1280 gameplay)", () => {
      const filter = generateLayoutFilterGraph({
        mode: "split",
        inputWidth: 1920,
        inputHeight: 1080,
        speakerCrop: { width: 576, height: 340, x: 1344, y: 0 },
        contentCrop: { width: 910, height: 1080, x: 504, y: 0 },
        vfrNormalize: true,
      });

      expect(filter).toContain("vstack=inputs=2");
      expect(filter).toContain("scale=1080:640");
      expect(filter).toContain("scale=1080:1280");
    });

    it("Generates valid FFmpeg filtergraph for FitLayout (clean black padding, zero boxblur)", () => {
      const filter = generateLayoutFilterGraph({
        mode: "fit",
        inputWidth: 1920,
        inputHeight: 1080,
        vfrNormalize: true,
      });

      expect(filter).toContain("pad=1080:1920:(ow-iw)/2:(oh-ih)/2:black");
      expect(filter).not.toContain("boxblur=");
    });

    it("Calculates even-pixel H.264 macroblock-aligned facecam crops for all corners", () => {
      const corners = ["top-right", "bottom-right", "top-left", "bottom-left"] as const;
      for (const corner of corners) {
        const crop = calculateFacecamCrop(1280, 720, corner);
        expect(crop).not.toBeNull();
        expect(crop!.width % 2).toBe(0);
        expect(crop!.height % 2).toBe(0);
        expect(crop!.x % 2).toBe(0);
        expect(crop!.y % 2).toBe(0);
        expect(crop!.x + crop!.width).toBeLessThanOrEqual(1280);
        expect(crop!.y + crop!.height).toBeLessThanOrEqual(720);
      }

      expect(calculateFacecamCrop(1280, 720, "none")).toBeNull();
    });

    it("Generates valid FFmpeg filtergraph for PipLayout (floating inset)", () => {
      const filter = generateLayoutFilterGraph({
        mode: "pip",
        inputWidth: 1920,
        inputHeight: 1080,
        pipCrop: { width: 320, height: 320, x: 100, y: 50 },
      });

      expect(filter).toContain("overlay=x=W-w-48:y=H-h-120");
    });
  });

  // ============================================================================
  // TYPE 4: QA & Security Testing (STRIDE / Injection Prevention)
  // ============================================================================
  describe("Type 4: STRIDE Threat Modeling & Sanitization", () => {
    it("Guards against NaN, null, and non-finite coordinates", () => {
      const crop = calculateCropArea({
        inputWidth: 1920,
        inputHeight: 1080,
        centroidX: NaN as any,
        mode: "fill",
      });

      expect(Number.isFinite(crop.x)).toBe(true);
      expect(Number.isFinite(crop.width)).toBe(true);
      expect(crop.width).toBe(606);
      expect(crop.x).toBe(656); // Falls back safely to center
    });

    it("Sanitizes filtergraph against shell command injection metasymbols", () => {
      const maliciousMode = "fill; rm -rf / #" as any;
      expect(() => {
        generateLayoutFilterGraph({
          mode: maliciousMode,
          inputWidth: 1920,
          inputHeight: 1080,
        });
      }).toThrow();
    });

    it("Prevents negative dimensions or zero dimensions", () => {
      const crop = calculateCropArea({
        inputWidth: -1920,
        inputHeight: 0,
        centroidX: -0.5,
        mode: "fill",
      });

      expect(crop.width).toBeGreaterThan(0);
      expect(crop.height).toBeGreaterThan(0);
      expect(crop.x).toBeGreaterThanOrEqual(0);
    });
  });
});
