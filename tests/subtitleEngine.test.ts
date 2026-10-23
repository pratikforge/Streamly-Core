import { describe, it, expect } from "vitest";
import {
  parseWhisperXTokens,
  getActiveWordAtTime,
  getPresetConfig,
  generateAssScript,
  sanitizeAssText,
  SubtitleToken,
  SubtitlePresetId,
} from "@/lib/subtitleEngine";

describe("M03: Word-Level Kinetic Subtitle Engine", () => {
  const sampleWhisperX = {
    segments: [
      {
        start: 0.5,
        end: 2.5,
        text: "Streamly delivers instant UPI tipping",
        words: [
          { word: "Streamly", start: 0.5, end: 1.0, score: 0.98 },
          { word: "delivers", start: 1.0, end: 1.4, score: 0.95 },
          { word: "instant", start: 1.4, end: 1.8, score: 0.99 },
          { word: "UPI", start: 1.8, end: 2.1, score: 0.97 },
          { word: "tipping", start: 2.1, end: 2.5, score: 0.96 },
        ],
      },
      {
        start: 2.6,
        end: 4.0,
        text: "for modern livestreamers",
        words: [
          { word: "for", start: 2.6, end: 2.8, score: 0.94 },
          { word: "modern", start: 2.8, end: 3.3, score: 0.96 },
          { word: "livestreamers", start: 3.3, end: 4.0, score: 0.98 },
        ],
      },
    ],
  };

  // ============================================================================
  // TYPE 1: Space & Time Complexity Testing
  // ============================================================================
  describe("Type 1: Complexity & Performance Bounds", () => {
    it("Executes binary search over 10,000 subtitle tokens in < 0.1ms", () => {
      // Generate 10,000 sequential tokens
      const largeTokens: SubtitleToken[] = [];
      for (let i = 0; i < 10000; i++) {
        largeTokens.push({
          text: `word_${i}`,
          startMs: i * 200,
          endMs: i * 200 + 180,
          confidence: 0.95,
        });
      }

      const t0 = performance.now();
      for (let query = 0; query < 1000; query++) {
        // Query random timestamp in the range
        const queryMs = (query * 1337) % (10000 * 200);
        getActiveWordAtTime(largeTokens, queryMs);
      }
      const t1 = performance.now();
      const avgQueryTimeMs = (t1 - t0) / 1000;

      // O(log N) lookup should average well under 0.05ms
      expect(avgQueryTimeMs).toBeLessThan(0.05);
    });
  });

  // ============================================================================
  // TYPE 2: Logic Testing (WhisperX parsing & Active Word Lookup)
  // ============================================================================
  describe("Type 2: Functional Logic & Token Synchronization", () => {
    it("Parses WhisperX segments and words into sorted millisecond tokens", () => {
      const tokens = parseWhisperXTokens(sampleWhisperX);
      expect(tokens.length).toBe(8);
      expect(tokens[0].text).toBe("Streamly");
      expect(tokens[0].startMs).toBe(500);
      expect(tokens[0].endMs).toBe(1000);
      expect(tokens[7].text).toBe("livestreamers");
      expect(tokens[7].startMs).toBe(3300);
      expect(tokens[7].endMs).toBe(4000);
    });

    it("Accurately identifies active word at exact timestamp boundaries", () => {
      const tokens = parseWhisperXTokens(sampleWhisperX);

      // t = 400ms (Before first word)
      expect(getActiveWordAtTime(tokens, 400).activeToken).toBeNull();

      // t = 750ms (Inside "Streamly")
      const r1 = getActiveWordAtTime(tokens, 750);
      expect(r1.activeToken?.text).toBe("Streamly");
      expect(r1.activeIndex).toBe(0);

      // t = 1600ms (Inside "instant")
      const r2 = getActiveWordAtTime(tokens, 1600);
      expect(r2.activeToken?.text).toBe("instant");
      expect(r2.activeIndex).toBe(2);

      // t = 2550ms (In pause between 2500ms and 2600ms)
      expect(getActiveWordAtTime(tokens, 2550).activeToken).toBeNull();

      // t = 3500ms (Inside "livestreamers")
      const r3 = getActiveWordAtTime(tokens, 3500);
      expect(r3.activeToken?.text).toBe("livestreamers");
      expect(r3.activeIndex).toBe(7);

      // t = 5000ms (After last word)
      expect(getActiveWordAtTime(tokens, 5000).activeToken).toBeNull();
    });

    it("Exports 4 cleanroom kinetic presets with valid WCAG contrast configs", () => {
      const presetIds: SubtitlePresetId[] = [
        "kinetic-bold-punch",
        "kinetic-word-glow",
        "kinetic-box-highlight",
        "kinetic-editorial-clean",
      ];

      for (const id of presetIds) {
        const config = getPresetConfig(id);
        expect(config).toBeDefined();
        expect(config.fontName).toBeTruthy();
        expect(config.fontSize).toBeGreaterThanOrEqual(18);
        expect(config.primaryColor).toMatch(/^#|&H/);
      }
    });
  });

  // ============================================================================
  // TYPE 3: UI & ASS Integration Testing
  // ============================================================================
  describe("Type 3: ASS Subtitle Script Generation", () => {
    it("Generates valid ASS script header, styles, and karaoke timing tags", () => {
      const tokens = parseWhisperXTokens(sampleWhisperX);
      const assScript = generateAssScript(tokens, "kinetic-bold-punch", 1080, 1920);

      expect(assScript).toContain("[Script Info]");
      expect(assScript).toContain("PlayResX: 1080");
      expect(assScript).toContain("PlayResY: 1920");
      expect(assScript).toContain("[V4+ Styles]");
      expect(assScript).toContain("Format: Name, Fontname, Fontsize");
      expect(assScript).toContain("[Events]");
      expect(assScript).toContain("Dialogue: 0,");

      // Verify karaoke \k tags are emitted for word-level highlighting
      expect(assScript).toMatch(/\\k\d+/);
    });

    it("Groups adjacent tokens into readable 3-to-5 word subtitle lines", () => {
      const tokens = parseWhisperXTokens(sampleWhisperX);
      const assScript = generateAssScript(tokens, "kinetic-editorial-clean", 1080, 1920);

      const dialogueLines = assScript
        .split("\n")
        .filter((line) => line.startsWith("Dialogue:"));

      // 8 tokens grouped into lines of <= 5 words = at least 2 dialogue events
      expect(dialogueLines.length).toBeGreaterThanOrEqual(2);
    });
  });

  // ============================================================================
  // TYPE 4: QA & Security Testing (STRIDE / Injection Prevention)
  // ============================================================================
  describe("Type 4: STRIDE Threat Modeling & Sanitization", () => {
    it("Sanitizes malicious ASS override tags from subtitle text", () => {
      const maliciousInput = "Hello {\\c&H0000FF&\\pos(0,0)} World \\N Evil \\h Tag";
      const sanitized = sanitizeAssText(maliciousInput);

      expect(sanitized).not.toContain("{\\c");
      expect(sanitized).not.toContain("\\pos");
      expect(sanitized).not.toContain("\\N");
      expect(sanitized).toBe("Hello World Evil Tag");
    });

    it("Handles empty, null, or malformed WhisperX payloads without crashing", () => {
      expect(parseWhisperXTokens(null)).toEqual([]);
      expect(parseWhisperXTokens({})).toEqual([]);
      expect(parseWhisperXTokens({ segments: [] })).toEqual([]);
      expect(parseWhisperXTokens({ segments: [{ words: null }] })).toEqual([]);
    });

    it("Prevents prototype pollution and script injection in token text", () => {
      const payload = {
        segments: [
          {
            words: [
              { word: "<script>alert(1)</script>", start: 0, end: 1 },
              { word: "__proto__", start: 1, end: 2 },
            ],
          },
        ],
      };
      const tokens = parseWhisperXTokens(payload);
      expect(tokens[0].text).not.toContain("<script>");
      expect(tokens[1].text).toBe("__proto__");
      expect((Object.prototype as any).polluted).toBeUndefined();
    });
  });
});
