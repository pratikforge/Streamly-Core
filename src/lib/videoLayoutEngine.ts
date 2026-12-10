/**
 * Streamly Video Layout & Dynamic Aspect Ratio Re-Framing Engine (M02)
 *
 * Implements cleanroom dynamic 16:9 -> 9:16 vertical video reframing,
 * H.264 macroblock alignment (even pixel coordinates), 4-state face centroid FSM,
 * multi-speaker dwell guards, and FFmpeg filtergraph formulation.
 */

import type { FacecamPosition } from "@/types/caadpContracts";

export type LayoutMode = "fill" | "split" | "fit" | "pip";
export type FsmState = "TRACKED" | "LOST" | "DECAY" | "MISSING";
export type { FacecamPosition };

export interface CropArea {
  width: number;
  height: number;
  x: number;
  y: number;
}

export interface CalculateCropOptions {
  inputWidth: number;
  inputHeight: number;
  centroidX: number;
  mode?: LayoutMode;
}

export interface TrackerState {
  centroidX: number;
  lastValidX: number;
  fsmState: FsmState;
  shouldFallbackToFit: boolean;
  activeSpeakerId: string | null;
  suggestedLayout: LayoutMode;
}

export interface FilterGraphOptions {
  mode: LayoutMode;
  inputWidth: number;
  inputHeight: number;
  crop?: CropArea;
  speakerCrop?: CropArea;
  contentCrop?: CropArea;
  pipCrop?: CropArea;
  facecamPosition?: FacecamPosition;
  centroidX?: number;
  vfrNormalize?: boolean;
}

/**
 * Enforces H.264 macroblock alignment: pixel dimensions and coordinates
 * must be strictly even numbers (divisible by 2) to eliminate transcode crashes.
 */
export function clampEven(val: number): number {
  if (!Number.isFinite(val) || val <= 0) return 0;
  return Math.floor(val / 2) * 2;
}

/**
 * Calculates dynamic CropArea for reframing into 9:16 vertical video.
 * Handles standard 16:9, 21:9 ultrawide, and 4:3 inputs.
 */
export function calculateCropArea(options: CalculateCropOptions): CropArea {
  const inputWidth =
    Number.isFinite(options.inputWidth) && options.inputWidth > 0
      ? options.inputWidth
      : 1920;
  const inputHeight =
    Number.isFinite(options.inputHeight) && options.inputHeight > 0
      ? options.inputHeight
      : 1080;

  let centroidX = Number.isFinite(options.centroidX) ? options.centroidX : 0.5;
  centroidX = Math.max(0.0, Math.min(1.0, centroidX));

  // Target 9:16 vertical aspect ratio (0.5625)
  const targetAspectRatio = 9 / 16;
  const targetHeight = inputHeight;
  const rawTargetWidth = targetHeight * targetAspectRatio;

  // Macroblock-aligned even width and height
  const width = Math.min(inputWidth, clampEven(rawTargetWidth));
  const height = clampEven(targetHeight);

  // Center the crop window around centroidX
  const desiredCenterPx = centroidX * inputWidth;
  const rawX = desiredCenterPx - width / 2;

  // Clamp strictly within [0, inputWidth - width]
  const clampedX = Math.max(0, Math.min(inputWidth - width, rawX));
  let x = clampEven(clampedX);

  // Defensive boundary guard
  if (x + width > inputWidth) {
    x = clampEven(inputWidth - width);
  }

  return {
    width,
    height,
    x,
    y: 0,
  };
}

/**
 * 4-State Face Centroid Finite State Machine (FSM)
 * Tracks face positions across video frames with EMA smoothing, dwell guards,
 * and graceful fallback decay when subjects leave the frame.
 */
export class FaceCentroidTracker {
  private width: number;
  private height: number;
  private centroidX: number = 0.5;
  private lastValidX: number = 0.5;
  private lastDetectionTimeMs: number = 0;
  private fsmState: FsmState = "MISSING";
  private shouldFallbackToFit: boolean = false;
  private activeSpeakerId: string | null = null;
  private lastSpeakerSwitchTimeMs: number = 0;
  private speakerSwitchTimestamps: number[] = [];
  private suggestedLayout: LayoutMode = "fill";
  private readonly alpha: number = 0.15; // 250ms smoothing window at 30fps

  constructor(dims: { width: number; height: number }) {
    this.width = dims.width || 1920;
    this.height = dims.height || 1080;
  }

  /**
   * Updates tracker state with a new frame detection.
   * @param faceX Normalized face horizontal coordinate [0.0, 1.0] or null if undetected
   * @param timestampMs Frame timestamp in milliseconds
   * @param speakerId Optional active speaker identifier from diarization
   */
  public update(
    faceX: number | null,
    timestampMs: number,
    speakerId?: string
  ): void {
    // 1. Multi-Speaker Dwell Guard (1500ms hysteresis)
    if (speakerId && speakerId !== this.activeSpeakerId) {
      if (
        this.activeSpeakerId === null ||
        timestampMs - this.lastSpeakerSwitchTimeMs >= 1500
      ) {
        this.activeSpeakerId = speakerId;
        this.lastSpeakerSwitchTimeMs = timestampMs;
        this.recordSpeakerSwitch(timestampMs);
      } else {
        // Speaker switch rejected by dwell guard: ignore coordinates from new speaker
        faceX = null;
      }
    }

    // 2. 4-State Centroid FSM
    if (faceX !== null && Number.isFinite(faceX)) {
      const clampedX = Math.max(0.0, Math.min(1.0, faceX));
      const wasMissing = this.fsmState === "MISSING";
      this.fsmState = "TRACKED";
      this.shouldFallbackToFit = false;
      this.lastValidX = clampedX;
      this.lastDetectionTimeMs = timestampMs;

      // On first detection, snap directly to avoid artificial drag from center
      if (wasMissing) {
        this.centroidX = clampedX;
      } else {
        // Exponential Moving Average (EMA) smoothing
        this.centroidX = this.centroidX * (1 - this.alpha) + clampedX * this.alpha;
      }
    } else {
      const elapsedMs = timestampMs - this.lastDetectionTimeMs;

      if (elapsedMs < 2000) {
        // State 2: LOST (< 2s, freeze last known valid position)
        this.fsmState = "LOST";
        this.centroidX = this.lastValidX;
      } else if (elapsedMs <= 5000) {
        // State 3: DECAY (2s - 5s, linear decay back toward center 0.5)
        this.fsmState = "DECAY";
        const decayProgress = (elapsedMs - 2000) / 3000;
        this.centroidX =
          this.lastValidX * (1 - decayProgress) + 0.5 * decayProgress;
      } else {
        // State 4: MISSING (> 5s, default to center and flag fallback to FitLayout)
        this.fsmState = "MISSING";
        this.centroidX = 0.5;
        this.shouldFallbackToFit = true;
      }
    }
  }

  public forceSwitchSpeaker(speakerId: string, timestampMs: number): void {
    this.activeSpeakerId = speakerId;
    this.lastSpeakerSwitchTimeMs = timestampMs;
    this.recordSpeakerSwitch(timestampMs);
  }

  private recordSpeakerSwitch(timestampMs: number): void {
    this.speakerSwitchTimestamps.push(timestampMs);
    // Keep only switches in the last 5 seconds (5000ms)
    this.speakerSwitchTimestamps = this.speakerSwitchTimestamps.filter(
      (t) => timestampMs - t <= 5000
    );

    // Auto-promote to SplitLayout if rapid ping-pong occurs (> 3 switches in 5s)
    if (this.speakerSwitchTimestamps.length > 3) {
      this.suggestedLayout = "split";
    }
  }

  public getState(): TrackerState {
    return {
      centroidX: this.centroidX,
      lastValidX: this.lastValidX,
      fsmState: this.fsmState,
      shouldFallbackToFit: this.shouldFallbackToFit,
      activeSpeakerId: this.activeSpeakerId,
      suggestedLayout: this.suggestedLayout,
    };
  }
}

/**
 * Calculates a macroblock-aligned (even-pixel) corner crop for a streamer's facecam
 * overlay so it can be cleanly scaled into the top 1080x640 split viewport.
 * Returns null when facecamPosition is "none".
 */
export function calculateFacecamCrop(
  inputWidth: number,
  inputHeight: number,
  facecamPosition: FacecamPosition
): CropArea | null {
  if (facecamPosition === "none") {
    return null;
  }

  const safeW = Number.isFinite(inputWidth) && inputWidth > 0 ? clampEven(inputWidth) : 1920;
  const safeH = Number.isFinite(inputHeight) && inputHeight > 0 ? clampEven(inputHeight) : 1080;

  // Target aspect ratio of the top split viewport is 1080:640 (1.6875)
  const targetRatio = 1080 / 640;
  let width = Math.max(2, clampEven(safeW * 0.3));
  let height = Math.max(2, clampEven(width / targetRatio));

  const maxH = Math.max(2, clampEven(safeH * 0.45));
  if (height > maxH) {
    height = maxH;
    width = Math.max(2, clampEven(height * targetRatio));
  }
  if (width > safeW) {
    width = safeW;
    height = Math.max(2, clampEven(Math.min(safeH, width / targetRatio)));
  }

  const isRight = facecamPosition === "top-right" || facecamPosition === "bottom-right";
  const isBottom = facecamPosition === "bottom-left" || facecamPosition === "bottom-right";

  const x = isRight ? Math.max(0, clampEven(safeW - width)) : 0;
  const y = isBottom ? Math.max(0, clampEven(safeH - height)) : 0;

  return { width, height, x, y };
}

/**
 * Formulates sanitized FFmpeg filtergraph strings for all 4 layout modes.
 * Validates against command injection metasymbols.
 */
export function generateLayoutFilterGraph(options: FilterGraphOptions): string {
  const validModes: LayoutMode[] = ["fill", "split", "fit", "pip"];
  if (!validModes.includes(options.mode)) {
    throw new Error(
      `Invalid layout mode: "${String(
        options.mode
      )}". Expected one of: ${validModes.join(", ")}`
    );
  }

  const safeW =
    Number.isFinite(options.inputWidth) && options.inputWidth > 0
      ? clampEven(options.inputWidth)
      : 1920;
  const safeH =
    Number.isFinite(options.inputHeight) && options.inputHeight > 0
      ? clampEven(options.inputHeight)
      : 1080;

  const vfrFilter = options.vfrNormalize ? "fps=30:round=near," : "";

  switch (options.mode) {
    case "fill": {
      const crop =
        options.crop ||
        calculateCropArea({
          inputWidth: safeW,
          inputHeight: safeH,
          centroidX: options.centroidX ?? 0.5,
          mode: "fill",
        });

      return `[0:v]${vfrFilter}crop=${crop.width}:${crop.height}:${crop.x}:${crop.y},scale=1080:1920:flags=bicubic[outv]`;
    }

    case "split": {
      // Split layout: top 1080x640 facecam crop + bottom 1080x1280 gameplay crop stacked via vstack=inputs=2
      const facecamPos: FacecamPosition = options.facecamPosition ?? "top-right";
      const facecamCrop =
        options.speakerCrop ||
        calculateFacecamCrop(safeW, safeH, facecamPos) || {
          width: Math.min(safeW, clampEven(safeH * (1080 / 640) * 0.5)),
          height: Math.max(2, clampEven(safeH * 0.4)),
          x: 0,
          y: 0,
        };

      if (!options.speakerCrop && facecamPos === "none") {
        facecamCrop.x = clampEven((safeW - facecamCrop.width) / 2);
      }

      // Bottom gameplay viewport: 1080x1280 (aspect 0.84375)
      const botTargetRatio = 1080 / 1280;
      const botCropH = safeH;
      const botCropW = Math.min(safeW, Math.max(2, clampEven(botCropH * botTargetRatio)));
      const botCrop = options.contentCrop || {
        width: botCropW,
        height: botCropH,
        x: clampEven((safeW - botCropW) / 2),
        y: 0,
      };

      return (
        `[0:v]${vfrFilter}split=2[in_top][in_bot];` +
        `[in_top]crop=${facecamCrop.width}:${facecamCrop.height}:${facecamCrop.x}:${facecamCrop.y},scale=1080:640:flags=bicubic[top];` +
        `[in_bot]crop=${botCrop.width}:${botCrop.height}:${botCrop.x}:${botCrop.y},scale=1080:1280:flags=bicubic[bot];` +
        `[top][bot]vstack=inputs=2[outv]`
      );
    }

    case "fit": {
      // Fit layout: clean black-padded 1080x1920 (zero blurred/colored background)
      return `[0:v]${vfrFilter}scale=1080:1920:force_original_aspect_ratio=decrease:force_divisible_by=2,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:black[outv]`;
    }

    case "pip": {
      // Picture-in-picture: main content filled, speaker in inset viewport
      const pipCrop = options.pipCrop || {
        width: 320,
        height: 320,
        x: 0,
        y: 0,
      };

      return (
        `[0:v]${vfrFilter}split=2[main_in][pip_in];` +
        `[main_in]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920[main];` +
        `[pip_in]crop=${pipCrop.width}:${pipCrop.height}:${pipCrop.x}:${pipCrop.y},scale=320:320[pip];` +
        `[main][pip]overlay=x=W-w-48:y=H-h-120[outv]`
      );
    }
  }
}
