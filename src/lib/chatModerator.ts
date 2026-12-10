import { GoogleGenAI } from "@google/genai";
import { normalizeDonationText, screenDonationMessage } from "@/lib/safetyFilter";
import type {
  ModerationAction,
  ModerationCategory,
  ModerationMode,
  ModerationPolicy,
  ModerationResult,
  ModerationSpan,
} from "@/types/caadpContracts";

export type PolicyModeInput =
  | ModerationMode
  | "STRICT"
  | "BALANCED"
  | "RELAXED"
  | "PERMISSIVE"
  | "OFF"
  | "relaxed";

export interface ChatModerationPolicy extends ModerationPolicy {
  allowlistWords?: string[];
  blocklistWords?: string[];
  censorStyle?: "asterisks" | "redacted";
  aiEscalationEnabled?: boolean;
}

export interface ChatModerationResult extends ModerationResult {
  censoredText: string;
  riskScore: number;
  normalizedText: string;
  aiEscalated?: boolean;
  aiRationale?: string;
}

export interface ModerateChatInput {
  message: string;
  sender?: string;
  channel?: string;
  source?: "tip_message" | "chat" | "tts_preview";
  policy?: Partial<Omit<ChatModerationPolicy, "mode">> & {
    mode?: PolicyModeInput;
  };
  forceAiCheck?: boolean;
}

export const DEFAULT_MODERATION_POLICY: ChatModerationPolicy = {
  mode: "balanced",
  blockLinks: true,
  blockTtsInjection: true,
  censorCharacter: "*",
  customBlockedTerms: [],
  allowlistWords: [],
  blocklistWords: [],
  maxMessageLength: 500,
  holdThresholdSeverity: "medium",
  censorStyle: "asterisks",
  aiEscalationEnabled: true,
};

const CYRILLIC_HOMOGLYPHS: Record<string, string> = {
  "\u0430": "a",
  "\u0410": "A",
  "\u0435": "e",
  "\u0415": "E",
  "\u043E": "o",
  "\u041E": "O",
  "\u0440": "p",
  "\u0420": "P",
  "\u0441": "c",
  "\u0421": "C",
  "\u0445": "x",
  "\u0425": "X",
  "\u0456": "i",
  "\u0406": "I",
  "\u0443": "y",
  "\u0423": "Y",
  "\u043A": "k",
  "\u041A": "K",
};

interface RuleSpec {
  pattern: RegExp;
  category: ModerationCategory;
  severity: "low" | "medium" | "high";
  weight: number;
  label: string;
}

// Linear-time bounded patterns (no nested catastrophic backtracking)
const DIRECT_RULES: RuleSpec[] = [
  // Harassment & physical threats
  {
    pattern: /\b(?:tu\s+mil\s+raste\s+me|raste\s+me\s+tujhe\s+dekh\s+lunga|dekh\s+lunga|dekh\s+lenge|ghar\s+aake\s+peetunga|bahar\s+mil|bahar\s+aaja|jaan\s+se\s+maar\s+dunga|maar\s+dunga|thok\s+dunga|peetunga|chhodunga\s+nahi)\b/gi,
    category: "harassment",
    severity: "high",
    weight: 85,
    label: "Hinglish physical threat",
  },
  {
    pattern: /\b(?:i\s+will\s+(?:kill|find|beat|hunt)\s+you|come\s+outside\s+and\s+fight|kys|kill\s+yourself)\b/gi,
    category: "harassment",
    severity: "high",
    weight: 90,
    label: "Harassment / self-harm threat",
  },

  // Severe slurs & hate speech (English + Hinglish)
  {
    pattern: /\b(?:n[i1!|]gg[ae3]r|n[i1!|]gg[a@]|r[e3]t[a@]rd(?:ed)?|ch[a@]kk[a@]|r[a@]nd[i1!]|rakhel)\b/gi,
    category: "hate_speech",
    severity: "high",
    weight: 85,
    label: "Hate speech / severe slur",
  },
  {
    pattern: /m[@a]{1,3}\s*k[i1!]\s*ch[@oau0]{1,4}t/gi,
    category: "hate_speech",
    severity: "high",
    weight: 90,
    label: "Severe Hinglish slur",
  },

  // English & Hinglish profanity (including common leetspeak & separators)
  {
    pattern: /\b(?:f[\W_]*u[\W_]*c[\W_]*k(?:ing|er|ed|s)?|m[\W_]*o[\W_]*t[\W_]*h[\W_]*e[\W_]*r[\W_]*f[\W_]*u[\W_]*c[\W_]*k[\W_]*e[\W_]*r|b[\W_]*[i1!][\W_]*t[\W_]*c[\W_]*h(?:es|ing)?|a[\W_]*s[\W_]*s[\W_]*h[\W_]*o[\W_]*l[\W_]*e[\W_]*s?|b[\W_]*a[\W_]*s[\W_]*t[\W_]*a[\W_]*r[\W_]*d[\W_]*s?|c[\W_]*u[\W_]*n[\W_]*t[\W_]*s?|d[\W_]*i[\W_]*c[\W_]*k[\W_]*s?|p[\W_]*u[\W_]*s[\W_]*s[\W_]*y|w[\W_]*h[\W_]*o[\W_]*r[\W_]*e[\W_]*s?|s[\W_]*l[\W_]*u[\W_]*t[\W_]*s?)\b/gi,
    category: "profanity",
    severity: "medium",
    weight: 50,
    label: "English profanity",
  },
  {
    pattern: /\b(?:m[\W_]*[a@][\W_]*d[\W_]*[a@][\W_]*r[\W_]*c[\W_]*h[\W_]*[o0][\W_]*d|b[\W_]*h[\W_]*[e3][\W_]*n[\W_]*c[\W_]*h[\W_]*[o0][\W_]*d|b[\W_]*e[\W_]*h[\W_]*e[\W_]*n[\W_]*c[\W_]*h[\W_]*o[\W_]*d|c[\W_]*h[\W_]*u[\W_]*t[\W_]*[i1!][\W_]*y[\W_]*[ae3]|c[\W_]*h[\W_]*[o0]{2}[\W_]*t[\W_]*[i1!][\W_]*y[\W_]*[ae3]|b[\W_]*h[\W_]*[o0][\W_]*s[\W_]*d[\W_]*[i1!][\W_]*k[\W_]*[e3]|b[\W_]*h[\W_]*[o0][\W_]*s[\W_]*[a@][\W_]*d|g[\W_]*[a@]{1,2}[\W_]*n[\W_]*d[\W_]*u?|l[\W_]*[a@][\W_]*u[\W_]*d[\W_]*[a@]|l[\W_]*[a@][\W_]*w[\W_]*d[\W_]*[a@]|l[\W_]*[o0][\W_]*d[\W_]*[au]|l[\W_]*u[\W_]*n[\W_]*d|k[\W_]*[a@][\W_]*m[\W_]*[i1!][\W_]*n[\W_]*[ae3]|k[\W_]*u[\W_]*t[\W_]*t[\W_]*[aei]|s[\W_]*[a@]{1,2}[\W_]*l[\W_]*[aei]|h[\W_]*[a@][\W_]*r[\W_]*[a@]{1,2}[\W_]*m[\W_]*[i1!]|t[\W_]*[a@][\W_]*t[\W_]*t[\W_]*[ei]|mc|bc)\b/gi,
    category: "profanity",
    severity: "medium",
    weight: 55,
    label: "Hinglish profanity",
  },
  {
    pattern: /\b(?:suck|sucks|sucking|abusive|@bu\$ive|gaali|gali)\b/gi,
    category: "profanity",
    severity: "low",
    weight: 28,
    label: "Mild abusive term",
  },
];

const LINK_RULES: RuleSpec[] = [
  {
    pattern: /https?:\/\/[^\s<>"{}|\\^`[\]]{1,200}/gi,
    category: "link",
    severity: "low",
    weight: 30,
    label: "HTTP/HTTPS URL",
  },
  {
    pattern: /\bwww\.[^\s<>"{}|\\^`[\]]{1,150}/gi,
    category: "link",
    severity: "low",
    weight: 30,
    label: "WWW URL",
  },
  {
    pattern: /\b[a-z0-9-]{2,63}(?:\s*|\.)(?:dot|\.)\s*(?:com|org|net|in|io|co|me|gg|tv|xyz|live|link|top|site|online|app|dev|to)\b/gi,
    category: "link",
    severity: "low",
    weight: 32,
    label: "Obfuscated domain / spoken URL",
  },
  {
    pattern: /\b(?:t\.me|wa\.me|bit\.ly|tinyurl\.com|discord\.gg)\b(?:\/[^\s]{1,80})?/gi,
    category: "link",
    severity: "medium",
    weight: 45,
    label: "Shortened / invite link",
  },
];

const PHONE_REGEX = /(?:\+?91[\s\-_.]?)?(?:[6-9](?:[\s\-_.]*[0-9Oo]){9}|\d(?:[\s\-_.]*\d){9,11})/g;

const TTS_INJECTION_RULES: RuleSpec[] = [
  {
    pattern: /<\/?(?:speak|break|prosody|emphasis|say-as|audio|voice|phoneme)\b[^>]{0,120}>/gi,
    category: "tts_injection",
    severity: "high",
    weight: 70,
    label: "SSML tag injection",
  },
  {
    pattern: /\b(?:ignore\s+previous\s+instructions|system\s+override|disregard\s+safety)\b/gi,
    category: "tts_injection",
    severity: "high",
    weight: 75,
    label: "Prompt / TTS override injection",
  },
  {
    pattern: /(?:^|\s)(?:!tts|\/tts|\[pause\s*\d*\]|\[scream\])(?:\s|$)/gi,
    category: "tts_injection",
    severity: "medium",
    weight: 45,
    label: "TTS command directive",
  },
];

export function normalizeModerationMode(mode?: PolicyModeInput): ModerationMode {
  if (!mode) return "balanced";
  const lower = String(mode).trim().toLowerCase();
  if (lower === "strict") return "strict";
  if (lower === "relaxed" || lower === "permissive") return "permissive";
  if (lower === "off") return "off";
  return "balanced";
}

function escapeRegexLiteral(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function replaceHomoglyphsAndInvisibles(text: string): string {
  let out = text.normalize("NFKC").replace(/[\u200B-\u200D\uFEFF]/g, "");
  let mapped = "";
  for (let i = 0; i < out.length; i++) {
    const ch = out[i];
    mapped += CYRILLIC_HOMOGLYPHS[ch] ?? ch;
  }
  return mapped;
}

function sanitizeForPrompt(text: string): string {
  return text.replace(/<[^>]*>/g, "").replace(/[\r\n]+/g, " ").slice(0, 400);
}

function mergeSpans(spans: ModerationSpan[]): ModerationSpan[] {
  if (spans.length <= 1) return spans;
  const sorted = [...spans].sort((a, b) => a.start - b.start || b.end - a.end);
  const merged: ModerationSpan[] = [];
  for (const span of sorted) {
    const prev = merged[merged.length - 1];
    if (!prev || span.start > prev.end) {
      merged.push({ ...span });
    } else {
      prev.end = Math.max(prev.end, span.end);
      if (
        (span.severity === "high" && prev.severity !== "high") ||
        (span.severity === "medium" && prev.severity === "low")
      ) {
        prev.severity = span.severity;
        prev.category = span.category;
      }
    }
  }
  return merged;
}

function applyCensoring(
  text: string,
  spans: ModerationSpan[],
  policy: ChatModerationPolicy
): string {
  if (spans.length === 0) return text;
  const merged = mergeSpans(spans);
  const replacementToken =
    policy.censorStyle === "redacted"
      ? "[REDACTED]"
      : policy.censorCharacter === "#"
        ? "###"
        : "***";

  let result = "";
  let cursor = 0;
  for (const span of merged) {
    const start = Math.max(cursor, Math.min(span.start, text.length));
    const end = Math.max(start, Math.min(span.end, text.length));
    result += text.slice(cursor, start) + replacementToken;
    cursor = end;
  }
  result += text.slice(cursor);
  return result;
}

function isAllowlisted(term: string, allowSet: Set<string>): boolean {
  if (allowSet.size === 0) return false;
  const cleaned = term.toLowerCase().trim();
  if (allowSet.has(cleaned)) return true;
  const alphaOnly = cleaned.replace(/[^a-z0-9]/g, "");
  return alphaOnly.length > 0 && allowSet.has(alphaOnly);
}

function collectRuleMatches(
  text: string,
  rules: RuleSpec[],
  allowSet: Set<string>,
  spans: ModerationSpan[],
  reasons: string[],
  maxWeightRef: { value: number }
): void {
  for (const rule of rules) {
    rule.pattern.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = rule.pattern.exec(text)) !== null) {
      const matchedTerm = match[0];
      if (!matchedTerm || matchedTerm.length === 0) {
        rule.pattern.lastIndex += 1;
        continue;
      }
      if (isAllowlisted(matchedTerm, allowSet)) {
        continue;
      }
      spans.push({
        start: match.index,
        end: match.index + matchedTerm.length,
        matchedTerm,
        category: rule.category,
        severity: rule.severity,
      });
      if (!reasons.includes(rule.label)) {
        reasons.push(rule.label);
      }
      if (rule.weight > maxWeightRef.value) {
        maxWeightRef.value = rule.weight;
      }
    }
  }
}

function determineAction(
  mode: ModerationMode,
  riskScore: number,
  spans: ModerationSpan[],
  policy: ChatModerationPolicy
): { action: ModerationAction; ttsAllowed: boolean } {
  if (mode === "off") {
    return { action: "allow", ttsAllowed: true };
  }
  if (spans.length === 0 && riskScore < 20) {
    return { action: "allow", ttsAllowed: true };
  }

  const hasHigh = spans.some((s) => s.severity === "high");
  const hasMedium = spans.some((s) => s.severity === "medium");

  if (mode === "strict") {
    if (hasHigh || riskScore >= 65) {
      return { action: "block", ttsAllowed: false };
    }
    if (hasMedium || riskScore >= 30 || policy.holdThresholdSeverity === "low") {
      return { action: "hold", ttsAllowed: false };
    }
    return { action: "censor", ttsAllowed: true };
  }

  if (mode === "permissive") {
    if (riskScore >= 90) {
      return { action: "block", ttsAllowed: false };
    }
    if (hasHigh || riskScore >= 75) {
      return { action: "hold", ttsAllowed: false };
    }
    if (spans.length > 0 || riskScore >= 25) {
      return { action: "censor", ttsAllowed: true };
    }
    return { action: "allow", ttsAllowed: true };
  }

  // "balanced"
  if (riskScore >= 85) {
    return { action: "block", ttsAllowed: false };
  }
  if (hasHigh || (hasMedium && policy.holdThresholdSeverity !== "high") || riskScore >= 50) {
    return { action: "hold", ttsAllowed: false };
  }
  if (spans.length > 0 || riskScore >= 20) {
    return { action: "censor", ttsAllowed: true };
  }
  return { action: "allow", ttsAllowed: true };
}

/**
 * Synchronous deterministic multi-stage chat moderation engine.
 * O(n) linear pass over input length.
 */
export function moderateChatMessageSync(input: ModerateChatInput): ChatModerationResult {
  const rawMessage = typeof input.message === "string" ? input.message : "";
  const policy: ChatModerationPolicy = {
    ...DEFAULT_MODERATION_POLICY,
    ...input.policy,
    mode: normalizeModerationMode(input.policy?.mode),
  };

  const evaluatedAt = new Date().toISOString();

  if (!rawMessage.trim() || policy.mode === "off") {
    return {
      action: "allow",
      originalText: rawMessage,
      sanitizedText: rawMessage,
      censoredText: rawMessage,
      spans: [],
      ttsAllowed: true,
      riskScore: 0,
      normalizedText: rawMessage.trim().toLowerCase(),
      evaluatedAt,
    };
  }

  // Bound processing window to O(n) safe max length (allow scanning up to 4000 chars)
  const boundedText = rawMessage.slice(0, Math.max(policy.maxMessageLength, 4000));
  const homoglyphCleaned = replaceHomoglyphsAndInvisibles(boundedText);
  const { normalizedText } = normalizeDonationText(homoglyphCleaned);

  const allowSet = new Set(
    (policy.allowlistWords ?? [])
      .map((w) => w.trim().toLowerCase())
      .filter(Boolean)
  );

  const customTerms = Array.from(
    new Set([
      ...(policy.customBlockedTerms ?? []),
      ...(policy.blocklistWords ?? []),
    ])
  )
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && t.length <= 64);

  const spans: ModerationSpan[] = [];
  const reasons: string[] = [];
  const maxWeight = { value: 0 };

  // 1. Direct profanity, hate speech, harassment on original & homoglyph-cleaned text
  collectRuleMatches(boundedText, DIRECT_RULES, allowSet, spans, reasons, maxWeight);
  if (homoglyphCleaned !== boundedText && spans.length === 0) {
    collectRuleMatches(homoglyphCleaned, DIRECT_RULES, allowSet, spans, reasons, maxWeight);
  }

  // 2. Links check
  if (policy.blockLinks) {
    collectRuleMatches(boundedText, LINK_RULES, allowSet, spans, reasons, maxWeight);
  }

  // 3. TTS injection check
  if (policy.blockTtsInjection) {
    collectRuleMatches(boundedText, TTS_INJECTION_RULES, allowSet, spans, reasons, maxWeight);
  }

  // 4. Phone number / doxxing check
  PHONE_REGEX.lastIndex = 0;
  let phoneMatch: RegExpExecArray | null;
  while ((phoneMatch = PHONE_REGEX.exec(boundedText)) !== null) {
    const matchedTerm = phoneMatch[0];
    if (!isAllowlisted(matchedTerm, allowSet)) {
      spans.push({
        start: phoneMatch.index,
        end: phoneMatch.index + matchedTerm.length,
        matchedTerm,
        category: "harassment",
        severity: "high",
      });
      if (!reasons.includes("Phone number / doxxing")) {
        reasons.push("Phone number / doxxing");
      }
      maxWeight.value = Math.max(maxWeight.value, 85);
    }
  }

  // 5. Creator custom blocklist terms (escaped literal matching, respecting allowlist)
  for (const term of customTerms) {
    if (isAllowlisted(term, allowSet)) continue;
    const escaped = escapeRegexLiteral(term);
    const termRe = new RegExp(`\\b${escaped}\\b`, "gi");
    let m: RegExpExecArray | null;
    while ((m = termRe.exec(boundedText)) !== null) {
      if (!isAllowlisted(m[0], allowSet)) {
        spans.push({
          start: m.index,
          end: m.index + m[0].length,
          matchedTerm: m[0],
          category: "custom_term",
          severity: "medium",
        });
        if (!reasons.includes(`Custom blocked term: ${term}`)) {
          reasons.push(`Custom blocked term: ${term}`);
        }
        maxWeight.value = Math.max(maxWeight.value, 55);
      }
    }
  }

  // 6. Fallback cross-check with safetyFilter.ts for spelled-out phone numbers / spaced letters
  if (spans.length === 0) {
    const safety = screenDonationMessage(homoglyphCleaned);
    if (!safety.isSafe && safety.threatCategory) {
      const catMap: Record<string, { category: ModerationCategory; severity: "low" | "medium" | "high"; weight: number }> = {
        HARASSMENT: { category: "harassment", severity: "high", weight: 85 },
        ABUSIVE_LANGUAGE: { category: "profanity", severity: "medium", weight: 60 },
        LINK: { category: "link", severity: "low", weight: 35 },
        PHONE_NUMBER: { category: "harassment", severity: "high", weight: 85 },
      };
      const mapped = catMap[safety.threatCategory];
      if (mapped && (mapped.category !== "link" || policy.blockLinks)) {
        // Check if entire message or words are allowlisted
        const words = boundedText.trim().split(/\s+/);
        const allAllowlisted = words.length > 0 && words.every((w) => isAllowlisted(w, allowSet));
        if (!allAllowlisted) {
          spans.push({
            start: 0,
            end: boundedText.length,
            matchedTerm: boundedText.slice(0, 64),
            category: mapped.category,
            severity: mapped.severity,
          });
          reasons.push(safety.flaggedReason || "Forensic safety filter match");
          maxWeight.value = Math.max(maxWeight.value, mapped.weight);
        }
      }
    }
  }

  // 7. Excessive length / spam heuristic
  if (rawMessage.length > policy.maxMessageLength) {
    reasons.push(`Exceeds max length (${policy.maxMessageLength})`);
    maxWeight.value = Math.max(maxWeight.value, 25);
  }

  const mergedSpans = mergeSpans(spans);
  const multiSpanBonus = mergedSpans.length > 1 ? Math.min(15, (mergedSpans.length - 1) * 5) : 0;
  const riskScore = Math.min(100, Math.max(0, maxWeight.value + multiSpanBonus));

  const { action, ttsAllowed } = determineAction(policy.mode, riskScore, mergedSpans, policy);
  const censoredText =
    action === "allow" ? rawMessage : applyCensoring(boundedText, mergedSpans, policy);

  return {
    action,
    originalText: rawMessage,
    sanitizedText: censoredText,
    censoredText,
    spans: mergedSpans,
    ttsAllowed,
    riskScore,
    normalizedText,
    reason: reasons.length > 0 ? reasons.join("; ") : undefined,
    evaluatedAt,
  };
}

/**
 * Asynchronous multi-stage moderator with optional Gemini `gemini-flash-latest` escalation
 * for borderline messages when GEMINI_API_KEY is configured.
 */
export async function moderateChatMessage(
  input: ModerateChatInput
): Promise<ChatModerationResult> {
  const localResult = moderateChatMessageSync(input);
  const policy: ChatModerationPolicy = {
    ...DEFAULT_MODERATION_POLICY,
    ...input.policy,
    mode: normalizeModerationMode(input.policy?.mode),
  };

  const apiKey = process.env.GEMINI_API_KEY;
  const isBorderline = localResult.riskScore >= 25 && localResult.riskScore <= 75;

  if (
    !apiKey ||
    policy.mode === "off" ||
    policy.aiEscalationEnabled === false ||
    (!isBorderline && !input.forceAiCheck)
  ) {
    return localResult;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const safeText = sanitizeForPrompt(localResult.normalizedText || input.message);
    const prompt = [
      "You are a livestream chat & TTS safety classifier for English and Hinglish.",
      "Classify the user message strictly as JSON: {\"riskScore\": number (0-100), \"action\": \"allow\"|\"censor\"|\"hold\"|\"block\", \"rationale\": string}.",
      "Message:",
      safeText,
    ].join("\n");

    const response = await Promise.race([
      ai.models.generateContent({
        model: "gemini-flash-latest",
        contents: prompt,
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Gemini moderation timeout")), 2500)
      ),
    ]);

    const rawText = response?.text ?? "";
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return localResult;
    }

    const parsed = JSON.parse(jsonMatch[0]) as {
      riskScore?: unknown;
      action?: unknown;
      rationale?: unknown;
    };

    const aiScore =
      typeof parsed.riskScore === "number" && Number.isFinite(parsed.riskScore)
        ? Math.min(100, Math.max(0, Math.round(parsed.riskScore)))
        : localResult.riskScore;

    const combinedScore = Math.max(localResult.riskScore, aiScore);
    const { action, ttsAllowed } = determineAction(
      policy.mode,
      combinedScore,
      localResult.spans,
      policy
    );

    return {
      ...localResult,
      riskScore: combinedScore,
      action,
      ttsAllowed,
      aiEscalated: true,
      aiRationale: typeof parsed.rationale === "string" ? parsed.rationale.slice(0, 200) : undefined,
    };
  } catch {
    // Deterministic local fallback on API error or timeout
    return localResult;
  }
}
