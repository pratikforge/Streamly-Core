import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const SYSTEM_PROMPT = `You are an expert video analyst specializing in identifying "hype moments" in livestream and YouTube video content. 

Analyze the provided YouTube video and identify the 3-5 most exciting, high-energy, or viral-worthy moments (hype moments). These are moments where:
- The streamer/creator has an intense emotional reaction (excitement, surprise, clutch victory)
- There's a dramatic gameplay moment (clutch play, epic win, funny fail)
- Audience engagement would peak (crowd reactions, celebrations)
- Audio energy spikes (yelling, music drops, crowd noise)
- Something unexpected or viral-worthy happens

For each hype moment, provide:
1. The exact start timestamp (in seconds from video start)
2. The exact end timestamp (in seconds) - each clip should be 30-60 seconds long
3. A hype score from 0-100 (how exciting/viral-worthy is this moment)
4. A short title (max 6 words)
5. A brief reason explaining why this is a hype moment
6. 2-3 trigger signal tags (e.g., "AUDIO_SPIKE", "CROWD_REACTION", "CLUTCH_MOMENT", "EPIC_PLAY", "CELEBRATION", "FUNNY_MOMENT", "EMOTIONAL_PEAK")
7. Estimated peak engagement metrics (messages per second estimate 1-50, donation count estimate 0-10)

IMPORTANT: Respond ONLY with valid JSON in this exact format, no markdown, no code blocks, just raw JSON:
{
  "highlights": [
    {
      "title": "Epic Clutch Victory",
      "startTime": 120,
      "endTime": 165,
      "hypeScore": 95,
      "reason": "Incredible 1v3 clutch with last-second defuse",
      "triggerSignals": ["CLUTCH_MOMENT", "AUDIO_SPIKE", "CROWD_REACTION"],
      "peakMsgsPerSec": 35,
      "donationsInWindow": 5
    }
  ]
}

Sort highlights by hypeScore descending (best moment first). Ensure clips don't overlap. Each clip MUST be between 30-60 seconds.`;

export async function POST(request: NextRequest) {
  if (!GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "Gemini API key not configured" },
      { status: 500 }
    );
  }

  try {
    const { youtubeUrl, videoId } = await request.json();

    if (!youtubeUrl || !videoId) {
      return NextResponse.json(
        { error: "Missing youtubeUrl or videoId" },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

    const interaction = await ai.interactions.create({
      model: "gemini-3.8-flash",
      input: [
        { type: "text" as const, text: SYSTEM_PROMPT + "\n\nAnalyze this YouTube video and identify the top 3-5 hype moments. Return ONLY raw JSON." },
        {
          type: "video" as const,
          uri: youtubeUrl,
        },
      ],
    });

    const anyInteraction = interaction as any;
    let rawText = anyInteraction.output_text ?? anyInteraction.outputText ?? "";
    if (!rawText && interaction.steps) {
      for (const step of interaction.steps) {
        if (step.type === "model_output" && Array.isArray((step as any).content)) {
          for (const item of (step as any).content) {
            if (item.text) {
              rawText = item.text;
              break;
            }
          }
        }
      }
    }
    console.log("=== GEMINI RAW RESPONSE ===", rawText);

    let parsed: any = null;

    // 1. Try direct parse
    try {
      parsed = JSON.parse(rawText.trim());
    } catch {
      // 2. Try markdown code block extraction
      const codeBlockMatch = rawText.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
      if (codeBlockMatch && codeBlockMatch[1]) {
        try {
          parsed = JSON.parse(codeBlockMatch[1].trim());
        } catch {
          // continue
        }
      }

      // 3. Try matching outer object { ... }
      if (!parsed) {
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          try {
            parsed = JSON.parse(jsonMatch[0]);
          } catch {
            // continue
          }
        }
      }

      // 4. Try matching outer array [ ... ]
      if (!parsed) {
        const arrayMatch = rawText.match(/\[[\s\S]*\]/);
        if (arrayMatch) {
          try {
            const arr = JSON.parse(arrayMatch[0]);
            parsed = { highlights: arr };
          } catch {
            // continue
          }
        }
      }
    }

    if (!parsed) {
      console.error("Could not parse JSON from Gemini:", rawText);
      return NextResponse.json(
        { error: "Failed to parse Gemini response", raw: rawText },
        { status: 502 }
      );
    }

    // Transform to HypeHighlight format
    const highlights = (parsed.highlights || []).map(
      (h: {
        title: string;
        startTime: number;
        endTime: number;
        hypeScore: number;
        reason: string;
        triggerSignals: string[];
        peakMsgsPerSec: number;
        donationsInWindow: number;
      }, idx: number) => {
        const startTime = Math.max(0, Math.floor(h.startTime));
        const endTime = Math.floor(h.endTime);
        const duration = endTime - startTime;

        const formatTime = (s: number) => {
          const mins = Math.floor(s / 60);
          const secs = Math.floor(s % 60);
          return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
        };

        return {
          id: `yt-ai-${videoId}-${idx}`,
          title: h.title || `Hype Moment #${idx + 1}`,
          startTime,
          endTime,
          timestampRange: `${formatTime(startTime)} - ${formatTime(endTime)}`,
          duration,
          hypeReason: h.reason || "AI-detected hype moment",
          triggerSignals: h.triggerSignals || ["AI_DETECTED"],
          hypeScore: Math.min(100, Math.max(0, h.hypeScore || 80)),
          videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
          metrics: {
            peakMsgsPerSec: h.peakMsgsPerSec || 10,
            donationsInWindow: h.donationsInWindow || 0,
            donationSum: (h.donationsInWindow || 0) * 50,
            hasGoal: false,
          },
        };
      }
    );

    return NextResponse.json({ highlights, model: "gemini-3.8-flash" });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Gemini video analysis error:", message);
    return NextResponse.json(
      { error: "Gemini analysis failed", details: message },
      { status: 500 }
    );
  }
}
