/**
 * Shared CAADP v3 Contracts (Stage-0)
 * Defines canonical DTOs for Moderation, VOD Highlight & Clip Export, and Tipping Preview engines.
 */

// ============================================================================
// 1. Moderation & TTS Guard Engine Contracts
// ============================================================================

export type ModerationMode = "strict" | "balanced" | "permissive" | "off";

export type ModerationAction = "allow" | "censor" | "hold" | "block";

export type ModerationCategory =
  | "profanity"
  | "hate_speech"
  | "harassment"
  | "spam"
  | "link"
  | "tts_injection"
  | "custom_term";

export interface ModerationSpan {
  start: number;
  end: number;
  matchedTerm: string;
  category: ModerationCategory;
  severity: "low" | "medium" | "high";
}

export interface ModerationResult {
  action: ModerationAction;
  originalText: string;
  sanitizedText: string;
  spans: ModerationSpan[];
  ttsAllowed: boolean;
  reason?: string;
  evaluatedAt: string;
}

export interface ModerationPolicy {
  mode: ModerationMode;
  blockLinks: boolean;
  blockTtsInjection: boolean;
  censorCharacter: "*" | "#";
  customBlockedTerms: string[];
  maxMessageLength: number;
  holdThresholdSeverity: "low" | "medium" | "high";
}

export interface ModerationLogEntry {
  id: string;
  source: "tip_message" | "chat" | "tts_preview";
  senderName: string;
  amountINR?: number;
  action: ModerationAction;
  originalText: string;
  sanitizedText: string;
  spans: ModerationSpan[];
  createdAt: string;
}

// ============================================================================
// 2. VOD Highlight & 9:16 Clip Export Engine Contracts
// ============================================================================

export type FacecamPosition =
  | "top-right"
  | "bottom-right"
  | "top-left"
  | "bottom-left"
  | "none";

export interface UploadedVodItem {
  id: string;
  filename: string;
  displayName: string;
  fileSizeBytes: number;
  durationSec: number;
  mimeType: string;
  uploadedAt: string;
  status: "ready" | "analyzing" | "error";
  thumbnailUrl?: string;
}

export interface HighlightCandidate {
  id: string;
  vodId: string;
  title: string;
  startSec: number;
  endSec: number;
  hypeScore: number;
  peakChatVelocity: number;
  suggestedFacecam: FacecamPosition;
  reason: string;
}

export interface ClipExportRequest {
  vodId: string;
  highlightId?: string;
  title: string;
  startSec: number;
  endSec: number;
  facecamPosition: FacecamPosition;
  aspectRatio: "9:16";
  burnCaptions: boolean;
}

export interface ClipExportResult {
  exportId: string;
  vodId: string;
  status: "queued" | "processing" | "completed" | "failed";
  outputUrl?: string;
  durationSec: number;
  facecamPosition: FacecamPosition;
  createdAt: string;
  completedAt?: string;
  errorMessage?: string;
}

// ============================================================================
// 3. Tipping Preview & OBS Alertbox Contracts
// ============================================================================

export interface TippingPreviewConfig {
  creatorSlug: string;
  creatorName: string;
  upiVpa: string;
  tipperName: string;
  amountINR: number;
  message: string;
  ttsEnabled: boolean;
  ttsVoice: "en-IN-Standard-A" | "en-IN-Standard-B" | "hi-IN-Standard-A";
  moderationMode: ModerationMode;
  alertDurationMs: number;
  theme: "dark" | "light";
}
