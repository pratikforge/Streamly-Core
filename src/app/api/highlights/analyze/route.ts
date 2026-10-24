import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { score3ActVirality } from "@/lib/viralityJudge";

const GEMINI_API_KEY =
  process.env.GEMINI_API_KEY ||
  process.env.GOOGLE_API_KEY ||
  "";

const SYSTEM_PROMPT = `You are Streamly AI, an expert livestream highlights and viral moments detection engine.
Your task is to analyze livestream video content, chat velocity, audio dynamics, and event logs to identify the most engaging, high-energy, clutch, or emotional highlight moments.

Respond ONLY with valid JSON in this exact format:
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
}`;

export async function POST(request: NextRequest) {
  let videoId = "";
  try {
    let body: any;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          type: "https://streamly.live/errors/invalid-json-body",
          title: "Invalid Request Payload",
          status: 400,
          detail: "Request body could not be parsed as JSON.",
          code: "ERR_INVALID_JSON_BODY",
        },
        { status: 400, headers: { "Content-Type": "application/problem+json" } }
      );
    }

    const youtubeUrl = body.youtubeUrl || "";
    videoId = body.videoId || "";

    if (!youtubeUrl && !videoId) {
      return NextResponse.json(
        {
          type: "https://streamly.live/errors/missing-parameter",
          title: "Missing Video Reference",
          status: 400,
          detail: "Either youtubeUrl or videoId must be provided for AI highlight analysis.",
          code: "ERR_MISSING_VIDEO_REFERENCE",
        },
        { status: 400, headers: { "Content-Type": "application/problem+json" } }
      );
    }

    if (!GEMINI_API_KEY) {
      // RFC 7807 Error Response - Zero fake / mock fallback clips
      return NextResponse.json(
        {
          type: "https://streamly.live/errors/ai-service-unconfigured",
          title: "AI Analysis Service Not Configured",
          status: 503,
          detail: "The GEMINI_API_KEY environment variable is not configured. Please supply a valid Google Gemini API key to enable multimodal AI highlight extraction.",
          code: "ERR_AI_SERVICE_UNCONFIGURED",
          remediation: "Add GEMINI_API_KEY to your environment variables or connect an API key in Settings.",
        },
        { status: 503, headers: { "Content-Type": "application/problem+json" } }
      );
    }

    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    const interaction = await ai.interactions.create({
      model: "gemini-3.8-flash",
      input: [
        {
          type: "text" as const,
          text: SYSTEM_PROMPT + "\n\nAnalyze this YouTube video and identify the top 3-5 hype moments. Return ONLY raw JSON.",
        },
        {
          type: "video" as const,
          uri: youtubeUrl || `https://www.youtube.com/watch?v=${videoId}`,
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

    let parsed: any = null;
    try {
      parsed = JSON.parse(rawText.trim());
    } catch {
      const codeBlockMatch = rawText.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
      if (codeBlockMatch && codeBlockMatch[1]) {
        try {
          parsed = JSON.parse(codeBlockMatch[1].trim());
        } catch {
          // ignore
        }
      }
      if (!parsed) {
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          try {
            parsed = JSON.parse(jsonMatch[0]);
          } catch {
            // ignore
          }
        }
      }
    }

    if (!parsed || !Array.isArray(parsed.highlights)) {
      return NextResponse.json(
        {
          type: "https://streamly.live/errors/ai-parser-failure",
          title: "AI Analysis Output Unparseable",
          status: 502,
          detail: "The AI model returned output that could not be parsed into structured highlight moments.",
          code: "ERR_AI_PARSER_FAILURE",
          rawOutputSample: rawText ? rawText.slice(0, 200) : "empty",
        },
        { status: 502, headers: { "Content-Type": "application/problem+json" } }
      );
    }

    const highlights = parsed.highlights.map(
      (h: any, idx: number) => {
        const startTime = Math.max(0, Math.floor(h.startTime || 0));
        const endTime = Math.floor(h.endTime || startTime + 30);
        const duration = Math.max(1, endTime - startTime);

        const formatTime = (s: number) => {
          const mins = Math.floor(s / 60);
          const secs = Math.floor(s % 60);
          return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
        };

        const scorecard = score3ActVirality({
          startTime,
          endTime,
          duration,
          text: `${h.title || ""}. ${h.reason || ""}`,
          rawScore: h.hypeScore || 80,
        });

        return {
          id: `yt-ai-${videoId || "video"}-${idx}`,
          title: h.title || `Hype Moment #${idx + 1}`,
          startTime,
          endTime,
          timestampRange: `${formatTime(startTime)} - ${formatTime(endTime)}`,
          duration,
          hypeReason: h.reason || "AI-detected moment",
          triggerSignals: h.triggerSignals || ["AI_DETECTED"],
          hypeScore: scorecard.compositeScore,
          scorecard,
          videoUrl: youtubeUrl || `https://www.youtube.com/watch?v=${videoId}`,
          metrics: {
            peakMsgsPerSec: h.peakMsgsPerSec || 0,
            donationsInWindow: h.donationsInWindow || 0,
            donationSum: (h.donationsInWindow || 0) * 50,
            hasGoal: false,
          },
        };
      }
    );

    return NextResponse.json({ highlights, model: "gemini-3.8-flash" });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error("[highlights/analyze] Encountered unhandled error:", errorMsg);
    return NextResponse.json(
      {
        type: "https://streamly.live/errors/ai-inference-failed",
        title: "AI Highlight Inference Failed",
        status: 500,
        detail: errorMsg,
        code: "ERR_AI_INFERENCE_FAILED",
      },
      { status: 500, headers: { "Content-Type": "application/problem+json" } }
    );
  }
}
