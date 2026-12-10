import {
  ChatModerationPolicy,
  ChatModerationResult,
  DEFAULT_MODERATION_POLICY,
  normalizeModerationMode,
  PolicyModeInput,
} from "@/lib/chatModerator";
import type { ModerationAction, ModerationLogEntry } from "@/types/caadpContracts";

export const MAX_LOG_ENTRIES = 200;

export interface ChatModerationLogEntry extends ModerationLogEntry {
  channel?: string;
  censoredText: string;
  riskScore: number;
  reason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface ModerationStats {
  totalEvaluated: number;
  allowedCount: number;
  censoredCount: number;
  heldCount: number;
  blockedCount: number;
  averageRiskScore: number;
  currentBufferSize: number;
  maxBufferSize: number;
}

export interface PolicyUpdatePatch {
  mode?: PolicyModeInput;
  blockLinks?: boolean;
  blockTtsInjection?: boolean;
  censorCharacter?: "*" | "#";
  customBlockedTerms?: string[];
  allowlistWords?: string[];
  blocklistWords?: string[];
  maxMessageLength?: number;
  holdThresholdSeverity?: "low" | "medium" | "high";
  censorStyle?: "asterisks" | "redacted";
  aiEscalationEnabled?: boolean;
}

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function sanitizeStringArray(arr: unknown, maxItems = 200, maxLen = 64): string[] {
  if (!Array.isArray(arr)) return [];
  const cleaned: string[] = [];
  const seen = new Set<string>();
  for (const item of arr) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (!trimmed || trimmed.length > maxLen) continue;
    const lower = trimmed.toLowerCase();
    if (FORBIDDEN_KEYS.has(lower) || seen.has(lower)) continue;
    seen.add(lower);
    cleaned.push(trimmed);
    if (cleaned.length >= maxItems) break;
  }
  return cleaned;
}

class ModerationStore {
  private policy: ChatModerationPolicy = {
    ...DEFAULT_MODERATION_POLICY,
    customBlockedTerms: [],
    allowlistWords: [],
    blocklistWords: [],
  };

  // Ring buffer of up to MAX_LOG_ENTRIES (newest at index 0)
  private logs: ChatModerationLogEntry[] = [];
  private totalEvaluated = 0;
  private allowedCount = 0;
  private censoredCount = 0;
  private heldCount = 0;
  private blockedCount = 0;
  private cumulativeRiskScore = 0;

  public getPolicy(): ChatModerationPolicy {
    return {
      ...this.policy,
      customBlockedTerms: [...this.policy.customBlockedTerms],
      allowlistWords: [...(this.policy.allowlistWords ?? [])],
      blocklistWords: [...(this.policy.blocklistWords ?? [])],
    };
  }

  /**
   * Prototype-pollution-safe policy update using explicit field whitelisting.
   */
  public updatePolicy(patch: unknown): ChatModerationPolicy {
    if (!patch || typeof patch !== "object" || Array.isArray(patch)) {
      return this.getPolicy();
    }

    const record = patch as Record<string, unknown>;
    const next: ChatModerationPolicy = this.getPolicy();

    if (
      Object.prototype.hasOwnProperty.call(record, "mode") &&
      typeof record.mode === "string"
    ) {
      next.mode = normalizeModerationMode(record.mode as PolicyModeInput);
    }

    if (
      Object.prototype.hasOwnProperty.call(record, "blockLinks") &&
      typeof record.blockLinks === "boolean"
    ) {
      next.blockLinks = record.blockLinks;
    }

    if (
      Object.prototype.hasOwnProperty.call(record, "blockTtsInjection") &&
      typeof record.blockTtsInjection === "boolean"
    ) {
      next.blockTtsInjection = record.blockTtsInjection;
    }

    if (
      Object.prototype.hasOwnProperty.call(record, "censorCharacter") &&
      (record.censorCharacter === "*" || record.censorCharacter === "#")
    ) {
      next.censorCharacter = record.censorCharacter;
    }

    if (
      Object.prototype.hasOwnProperty.call(record, "censorStyle") &&
      (record.censorStyle === "asterisks" || record.censorStyle === "redacted")
    ) {
      next.censorStyle = record.censorStyle;
    }

    if (
      Object.prototype.hasOwnProperty.call(record, "aiEscalationEnabled") &&
      typeof record.aiEscalationEnabled === "boolean"
    ) {
      next.aiEscalationEnabled = record.aiEscalationEnabled;
    }

    if (
      Object.prototype.hasOwnProperty.call(record, "maxMessageLength") &&
      typeof record.maxMessageLength === "number" &&
      Number.isFinite(record.maxMessageLength)
    ) {
      next.maxMessageLength = Math.min(2000, Math.max(20, Math.round(record.maxMessageLength)));
    }

    if (
      Object.prototype.hasOwnProperty.call(record, "holdThresholdSeverity") &&
      (record.holdThresholdSeverity === "low" ||
        record.holdThresholdSeverity === "medium" ||
        record.holdThresholdSeverity === "high")
    ) {
      next.holdThresholdSeverity = record.holdThresholdSeverity;
    }

    if (Object.prototype.hasOwnProperty.call(record, "customBlockedTerms")) {
      next.customBlockedTerms = sanitizeStringArray(record.customBlockedTerms);
    }

    if (Object.prototype.hasOwnProperty.call(record, "blocklistWords")) {
      const cleaned = sanitizeStringArray(record.blocklistWords);
      next.blocklistWords = cleaned;
      if (!Object.prototype.hasOwnProperty.call(record, "customBlockedTerms")) {
        next.customBlockedTerms = cleaned;
      }
    }

    if (Object.prototype.hasOwnProperty.call(record, "allowlistWords")) {
      next.allowlistWords = sanitizeStringArray(record.allowlistWords);
    }

    this.policy = next;
    return this.getPolicy();
  }

  public recordLog(params: {
    result: ChatModerationResult;
    senderName: string;
    channel?: string;
    source?: "tip_message" | "chat" | "tts_preview";
    amountINR?: number;
  }): ChatModerationLogEntry {
    const id = `mod_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const entry: ChatModerationLogEntry = {
      id,
      source: params.source ?? "chat",
      senderName: params.senderName.slice(0, 64) || "Anonymous",
      channel: params.channel?.slice(0, 64),
      amountINR: params.amountINR,
      action: params.result.action,
      originalText: params.result.originalText,
      sanitizedText: params.result.sanitizedText,
      censoredText: params.result.censoredText,
      spans: params.result.spans,
      riskScore: params.result.riskScore,
      reason: params.result.reason,
      createdAt: params.result.evaluatedAt || new Date().toISOString(),
    };

    // Bounded ring buffer: keep newest MAX_LOG_ENTRIES entries
    this.logs.unshift(entry);
    if (this.logs.length > MAX_LOG_ENTRIES) {
      this.logs.length = MAX_LOG_ENTRIES;
    }

    this.totalEvaluated += 1;
    this.cumulativeRiskScore += params.result.riskScore;

    if (entry.action === "allow") this.allowedCount += 1;
    else if (entry.action === "censor") this.censoredCount += 1;
    else if (entry.action === "hold") this.heldCount += 1;
    else if (entry.action === "block") this.blockedCount += 1;

    return { ...entry };
  }

  public getLogs(limit = 50, actionFilter?: ModerationAction): ChatModerationLogEntry[] {
    const boundedLimit = Math.min(MAX_LOG_ENTRIES, Math.max(1, Math.floor(limit)));
    const source = actionFilter
      ? this.logs.filter((entry) => entry.action === actionFilter)
      : this.logs;
    return source.slice(0, boundedLimit).map((entry) => ({ ...entry }));
  }

  public updateLogAction(
    id: string,
    newAction: ModerationAction,
    reviewedBy = "creator"
  ): ChatModerationLogEntry | null {
    const idx = this.logs.findIndex((entry) => entry.id === id);
    if (idx === -1) return null;

    const entry = this.logs[idx];
    const prevAction = entry.action;

    if (prevAction !== newAction) {
      if (prevAction === "allow") this.allowedCount = Math.max(0, this.allowedCount - 1);
      else if (prevAction === "censor") this.censoredCount = Math.max(0, this.censoredCount - 1);
      else if (prevAction === "hold") this.heldCount = Math.max(0, this.heldCount - 1);
      else if (prevAction === "block") this.blockedCount = Math.max(0, this.blockedCount - 1);

      if (newAction === "allow") this.allowedCount += 1;
      else if (newAction === "censor") this.censoredCount += 1;
      else if (newAction === "hold") this.heldCount += 1;
      else if (newAction === "block") this.blockedCount += 1;
    }

    entry.action = newAction;
    entry.reviewedBy = reviewedBy;
    entry.reviewedAt = new Date().toISOString();
    if (newAction === "allow") {
      entry.sanitizedText = entry.originalText;
      entry.censoredText = entry.originalText;
    }

    return { ...entry };
  }

  public getStats(): ModerationStats {
    return {
      totalEvaluated: this.totalEvaluated,
      allowedCount: this.allowedCount,
      censoredCount: this.censoredCount,
      heldCount: this.heldCount,
      blockedCount: this.blockedCount,
      averageRiskScore:
        this.totalEvaluated > 0
          ? Math.round((this.cumulativeRiskScore / this.totalEvaluated) * 10) / 10
          : 0,
      currentBufferSize: this.logs.length,
      maxBufferSize: MAX_LOG_ENTRIES,
    };
  }

  public reset(): void {
    this.policy = {
      ...DEFAULT_MODERATION_POLICY,
      customBlockedTerms: [],
      allowlistWords: [],
      blocklistWords: [],
    };
    this.logs = [];
    this.totalEvaluated = 0;
    this.allowedCount = 0;
    this.censoredCount = 0;
    this.heldCount = 0;
    this.blockedCount = 0;
    this.cumulativeRiskScore = 0;
  }
}

const globalStore = globalThis as unknown as {
  __streamlyModerationStore?: ModerationStore;
};

export const moderationStore: ModerationStore =
  globalStore.__streamlyModerationStore ??
  (globalStore.__streamlyModerationStore = new ModerationStore());

export function getPolicy(): ChatModerationPolicy {
  return moderationStore.getPolicy();
}

export function updatePolicy(patch: unknown): ChatModerationPolicy {
  return moderationStore.updatePolicy(patch);
}

export function recordLog(params: {
  result: ChatModerationResult;
  senderName: string;
  channel?: string;
  source?: "tip_message" | "chat" | "tts_preview";
  amountINR?: number;
}): ChatModerationLogEntry {
  return moderationStore.recordLog(params);
}

export function getLogs(limit = 50, actionFilter?: ModerationAction): ChatModerationLogEntry[] {
  return moderationStore.getLogs(limit, actionFilter);
}

export function updateLogAction(
  id: string,
  newAction: ModerationAction,
  reviewedBy?: string
): ChatModerationLogEntry | null {
  return moderationStore.updateLogAction(id, newAction, reviewedBy);
}

export function getStats(): ModerationStats {
  return moderationStore.getStats();
}

export function resetModerationStore(): void {
  moderationStore.reset();
}
