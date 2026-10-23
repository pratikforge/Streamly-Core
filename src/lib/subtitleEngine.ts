/**
 * Streamly Word-Level Kinetic Subtitle Engine (M03)
 *
 * Parses WhisperX forced-alignment word phonemes, provides O(log N) active-word
 * binary lookup at 60fps, implements 4 cleanroom kinetic presets, and compiles
 * sanitized ASS karaoke scripts for FFmpeg burning.
 */

export interface SubtitleToken {
  text: string;
  startMs: number;
  endMs: number;
  confidence: number;
  speaker?: string;
}

export type SubtitlePresetId =
  | "kinetic-bold-punch"
  | "kinetic-word-glow"
  | "kinetic-box-highlight"
  | "kinetic-editorial-clean";

export interface SubtitleStyleConfig {
  id: SubtitlePresetId;
  name: string;
  fontName: string;
  fontSize: number;
  primaryColor: string;
  activeWordColor: string;
  activeWordBg?: string;
  bold: boolean;
  uppercase: boolean;
  outlineColor: string;
  outlineWidth: number;
  shadow: number;
  animationType: "pop" | "glow" | "box" | "editorial";
}

export const SUBTITLE_PRESETS: Record<SubtitlePresetId, SubtitleStyleConfig> = {
  "kinetic-bold-punch": {
    id: "kinetic-bold-punch",
    name: "Bold Punch",
    fontName: "Plus Jakarta Sans",
    fontSize: 54,
    primaryColor: "&H00FFFFFF", // White in ASS &HAABBGGRR
    activeWordColor: "&H0000D7FF", // High-impact gold/yellow in ASS &HAABBGGRR
    bold: true,
    uppercase: true,
    outlineColor: "&H000F172A", // Dark slate outline
    outlineWidth: 4,
    shadow: 2,
    animationType: "pop",
  },
  "kinetic-word-glow": {
    id: "kinetic-word-glow",
    name: "Word Glow",
    fontName: "Inter",
    fontSize: 48,
    primaryColor: "&H00FFFFFF",
    activeWordColor: "&H00F53D6D", // Purple brand glow in ASS &HAABBGGRR
    bold: true,
    uppercase: false,
    outlineColor: "&H000F172A",
    outlineWidth: 3,
    shadow: 1,
    animationType: "glow",
  },
  "kinetic-box-highlight": {
    id: "kinetic-box-highlight",
    name: "Box Highlight",
    fontName: "Inter",
    fontSize: 46,
    primaryColor: "&H00FFFFFF",
    activeWordColor: "&H000F172A",
    activeWordBg: "#ffffff",
    bold: true,
    uppercase: false,
    outlineColor: "&H000F172A",
    outlineWidth: 2,
    shadow: 0,
    animationType: "box",
  },
  "kinetic-editorial-clean": {
    id: "kinetic-editorial-clean",
    name: "Editorial Clean",
    fontName: "Inter",
    fontSize: 42,
    primaryColor: "&H00F1F5F9",
    activeWordColor: "&H00E5464F",
    bold: false,
    uppercase: false,
    outlineColor: "&H000F172A",
    outlineWidth: 2,
    shadow: 0,
    animationType: "editorial",
  },
};

/**
 * Sanitizes subtitle strings against ASS override tag injection and HTML tags.
 */
export function sanitizeAssText(text: string): string {
  if (!text || typeof text !== "string") return "";
  return text
    .replace(/<[^>]*>/g, "") // Strip HTML/script tags
    .replace(/\{[^}]*\}/g, "") // Strip ASS curly override tags (e.g. {\c&H...})
    .replace(/\\N/g, " ") // Replace newline escapes with space
    .replace(/\\[a-zA-Z]/g, "") // Strip single-character backslash escapes
    .replace(/\\/g, "") // Strip bare backslashes
    .replace(/\s+/g, " ") // Normalize multiple whitespace
    .trim();
}

/**
 * Parses WhisperX output containing segments and word-level phonemes.
 */
export function parseWhisperXTokens(raw: any): SubtitleToken[] {
  if (!raw || !raw.segments || !Array.isArray(raw.segments)) {
    return [];
  }

  const tokens: SubtitleToken[] = [];

  for (const seg of raw.segments) {
    if (seg.words && Array.isArray(seg.words)) {
      for (const w of seg.words) {
        const cleanText = sanitizeAssText(String(w.word || w.text || ""));
        if (!cleanText) continue;

        const startSec = Number(w.start ?? seg.start ?? 0);
        const endSec = Number(w.end ?? seg.end ?? startSec + 0.3);

        tokens.push({
          text: cleanText,
          startMs: Math.round(startSec * 1000),
          endMs: Math.round(endSec * 1000),
          confidence: Number(w.score ?? 0.95),
          speaker: w.speaker || seg.speaker,
        });
      }
    } else if (seg.text) {
      // Fallback: segment text without word breakdown (chunk naively)
      const words = String(seg.text).split(/\s+/).filter(Boolean);
      const segStartMs = Math.round((seg.start || 0) * 1000);
      const segEndMs = Math.round((seg.end || (seg.start || 0) + 2) * 1000);
      const stepMs = Math.max(100, Math.floor((segEndMs - segStartMs) / words.length));

      words.forEach((wordStr, idx) => {
        const cleanText = sanitizeAssText(wordStr);
        if (cleanText) {
          tokens.push({
            text: cleanText,
            startMs: segStartMs + idx * stepMs,
            endMs: Math.min(segEndMs, segStartMs + (idx + 1) * stepMs),
            confidence: 0.9,
            speaker: seg.speaker,
          });
        }
      });
    }
  }

  // Guarantee chronological sort
  return tokens.sort((a, b) => a.startMs - b.startMs);
}

/**
 * Binary search for the active subtitle word at a given timestamp in O(log N) time.
 */
export function getActiveWordAtTime(
  tokens: SubtitleToken[],
  timestampMs: number
): { activeToken: SubtitleToken | null; activeIndex: number } {
  if (!tokens || tokens.length === 0) {
    return { activeToken: null, activeIndex: -1 };
  }

  let low = 0;
  let high = tokens.length - 1;

  while (low <= high) {
    const mid = (low + high) >> 1;
    const token = tokens[mid];

    if (token.startMs <= timestampMs && timestampMs < token.endMs) {
      return { activeToken: token, activeIndex: mid };
    } else if (timestampMs < token.startMs) {
      high = mid - 1;
    } else {
      low = mid + 1;
    }
  }

  return { activeToken: null, activeIndex: -1 };
}

/**
 * Returns configuration for a chosen subtitle preset.
 */
export function getPresetConfig(presetId: SubtitlePresetId): SubtitleStyleConfig {
  return SUBTITLE_PRESETS[presetId] || SUBTITLE_PRESETS["kinetic-bold-punch"];
}

function formatAssTimestamp(ms: number): string {
  const totalSeconds = Math.max(0, ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);
  const centiseconds = Math.floor((totalSeconds % 1) * 100);

  const pad = (num: number, size = 2) => String(num).padStart(size, "0");
  return `${hours}:${pad(minutes)}:${pad(seconds)}.${pad(centiseconds)}`;
}

/**
 * Generates an Advanced SubStation Alpha (.ass) subtitle file with word-by-word
 * karaoke timing (\k tags) for direct burning in FFmpeg.
 */
export function generateAssScript(
  tokens: SubtitleToken[],
  presetId: SubtitlePresetId,
  videoWidth = 1080,
  videoHeight = 1920
): string {
  const config = getPresetConfig(presetId);

  const header = `[Script Info]
Title: Streamly Kinetic Subtitles
ScriptType: v4.00+
WrapStyle: 0
PlayResX: ${videoWidth}
PlayResY: ${videoHeight}
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,${config.fontName},${config.fontSize},${config.primaryColor},${config.activeWordColor},${config.outlineColor},&H80000000,${config.bold ? 1 : 0},0,0,0,100,100,0,0,1,${config.outlineWidth},${config.shadow},2,60,60,260,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  if (!tokens || tokens.length === 0) {
    return header;
  }

  // Chunk tokens into small lines of 3 to 5 words or on long speech pauses (> 600ms)
  const lines: SubtitleToken[][] = [];
  let currentLine: SubtitleToken[] = [];

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const prev = currentLine[currentLine.length - 1];

    if (
      currentLine.length >= 5 ||
      (prev && token.startMs - prev.endMs > 600)
    ) {
      if (currentLine.length > 0) {
        lines.push(currentLine);
      }
      currentLine = [token];
    } else {
      currentLine.push(token);
    }
  }
  if (currentLine.length > 0) {
    lines.push(currentLine);
  }

  const events: string[] = [];

  for (const line of lines) {
    const lineStartMs = line[0].startMs;
    const lineEndMs = line[line.length - 1].endMs;
    const startStr = formatAssTimestamp(lineStartMs);
    const endStr = formatAssTimestamp(lineEndMs);

    // Build karaoke word tokens: {\k<centiseconds>}<word>
    const karaokeWords = line.map((tok) => {
      const durationCentis = Math.max(1, Math.round((tok.endMs - tok.startMs) / 10));
      const wordText = config.uppercase ? tok.text.toUpperCase() : tok.text;
      return `{\\k${durationCentis}}${wordText} `;
    });

    const eventLine = `Dialogue: 0,${startStr},${endStr},Default,,0,0,0,,${karaokeWords.join("").trim()}`;
    events.push(eventLine);
  }

  return header + events.join("\n") + "\n";
}
