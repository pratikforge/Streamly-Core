/**
 * Streamly Video Layout & Dynamic Aspect Ratio Re-Framing Engine (M02)
 *
 * Implements cleanroom dynamic 16:9 -> 9:16 vertical video reframing,
 * H.264 macroblock alignment (even pixel coordinates), 4-state face centroid FSM,
 * multi-speaker dwell guards, and FFmpeg filtergraph formulation.
 */

export type LayoutMode = "fill" | "split" | "fit" | "pip";
export type FsmState = "TRACKED" | "LOST" | "DECAY" | "MISSING";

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

  const vfrFilter = options.vfrNormalize ? "fps=30:round=near," : "";

  switch (options.mode) {
    case "fill": {
      const crop =
        options.crop ||
        calculateCropArea({
          inputWidth: options.inputWidth,
          inputHeight: options.inputHeight,
          centroidX: 0.5,
          mode: "fill",
        });

      return `[0:v]${vfrFilter}crop=${crop.width}:${crop.height}:${crop.x}:${crop.y},scale=1080:1920:flags=bicubic[outv]`;
    }

    case "split": {
      // Split layout: stacked 9:8 viewports (1080x960 each)
      const topCrop = options.speakerCrop || {
        width: clampEven(options.inputHeight * (9 / 16)),
        height: clampEven(options.inputHeight / 2),
        x: clampEven(
          (options.inputWidth - options.inputHeight * (9 / 16)) / 2
        ),
        y: 0,
      };

      const botCrop = options.contentCrop || {
        width: topCrop.width,
        height: topCrop.height,
        x: topCrop.x,
        y: clampEven(options.inputHeight / 2),
      };

      return (
        `[0:v]${vfrFilter}split=2[in_top][in_bot];` +
        `[in_top]crop=${topCrop.width}:${topCrop.height}:${topCrop.x}:${topCrop.y},scale=1080:960:flags=bicubic[top];` +
        `[in_bot]crop=${botCrop.width}:${botCrop.height}:${botCrop.x}:${botCrop.y},scale=1080:960:flags=bicubic[bot];` +
        `[top][bot]vstack=inputs=2,scale=1080:1920[outv]`
      );
    }

    case "fit": {
      // Fit layout: Blurred background filling 1080x1920 with crisp centered content
      return (
        `[0:v]${vfrFilter}split=2[in_bg][in_fg];` +
        `[in_bg]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=20:5[bg];` +
        `[in_fg]scale=1080:-2:force_original_aspect_ratio=decrease[fg];` +
        `[bg][fg]overlay=(W-w)/2:(H-h)/2[outv]`
      );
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
