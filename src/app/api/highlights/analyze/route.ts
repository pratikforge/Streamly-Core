import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { score3ActVirality } from "@/lib/viralityJudge";
import {
  detectLocalVodHighlights,
  validateAndResolveInputPath,
} from "@/lib/ffmpegClipper";
import {
  detectHypeMoments,
  formatSecondsToTime,
  parseRawChatLog,
} from "@/lib/highlightDetector";

const GEMINI_API_KEY =
  process.env.GEMINI_API_KEY ||
  process.env.GOOGLE_API_KEY ||
  "";

const GEMINI_MODEL = "gemini-flash-latest";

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

function parseGeminiJson(rawText: string): any {
  if (!rawText) return null;
  try {
    return JSON.parse(rawText.trim());
  } catch {
    const codeBlockMatch = rawText.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (codeBlockMatch?.[1]) {
      try {
        return JSON.parse(codeBlockMatch[1].trim());
      } catch {
        // ignore
      }
    }
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch {
        // ignore
      }
    }
  }
  return null;
}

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

    const vodPath = typeof body.vodPath === "string" ? body.vodPath.trim() : "";
    const youtubeUrl = typeof body.youtubeUrl === "string" ? body.youtubeUrl.trim() : "";
    videoId = typeof body.videoId === "string" ? body.videoId.trim() : "";
    const rawChatLog = typeof body.rawChatLog === "string" ? body.rawChatLog.trim() : "";

    if (!vodPath && !youtubeUrl && !videoId && !rawChatLog) {
      return NextResponse.json(
        {
          type: "https://streamly.live/errors/missing-parameter",
          title: "Missing Video or Chat Reference",
          status: 400,
          detail: "Provide vodPath, rawChatLog, youtubeUrl, or videoId for highlight analysis.",
          code: "ERR_MISSING_VIDEO_REFERENCE",
        },
        { status: 400, headers: { "Content-Type": "application/problem+json" } }
      );
    }

    // 1. Local VOD Path: real FFmpeg silencedetect + scene-change scoring (works without GEMINI_API_KEY)
    if (vodPath) {
      const pathCheck = validateAndResolveInputPath(vodPath);
      if (!pathCheck.valid) {
        return NextResponse.json(
          {
            type: "https://streamly.live/errors/invalid-path",
            title: "Invalid Video Path",
            status: 400,
            detail: pathCheck.error || "Invalid VOD path",
            code: "ERR_INVALID_PATH",
          },
          { status: 400, headers: { "Content-Type": "application/problem+json" } }
        );
      }

      const candidates = await detectLocalVodHighlights(vodPath);

      // Optional Gemini title/reason enrichment when API key is configured
      let enrichedMeta: Array<{ title?: string; reason?: string }> = [];
      if (GEMINI_API_KEY && candidates.length > 0) {
        try {
          const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
          const summaryPrompt = `Given these detected stream highlight windows from a local VOD, generate punchy 4-6 word titles and 1-sentence reasons as JSON {"items":[{"title":"...","reason":"..."}]}:\n${JSON.stringify(
            candidates.map((c) => ({
              startSec: c.startSec,
              endSec: c.endSec,
              hypeScore: c.hypeScore,
              reason: c.reason,
            }))
          )}`;
          const resp = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: summaryPrompt,
          });
          const parsed = parseGeminiJson(resp.text || "");
          if (Array.isArray(parsed?.items)) {
            enrichedMeta = parsed.items;
          }
        } catch {
          // Non-fatal: keep local FFmpeg titles/reasons
        }
      }

      const highlights = candidates.map((c, idx) => {
        const startTime = c.startSec;
        const endTime = c.endSec;
        const duration = Math.max(1, Math.round((endTime - startTime) * 10) / 10);
        const title = enrichedMeta[idx]?.title || c.title;
        const reason = enrichedMeta[idx]?.reason || c.reason;
        const scorecard = score3ActVirality({
          startTime,
          endTime,
          duration,
          text: `${title}. ${reason}`,
          rawScore: c.hypeScore,
        });

        return {
          id: c.id,
          vodId: c.vodId,
          title,
          startTime,
          endTime,
          startSec: startTime,
          endSec: endTime,
          timestampRange: `${formatSecondsToTime(startTime)} - ${formatSecondsToTime(endTime)}`,
          duration,
          hypeReason: reason,
          reason,
          triggerSignals: ["AUDIO_ENERGY", "SCENE_CHANGE"],
          hypeScore: Math.max(c.hypeScore, scorecard.compositeScore),
          suggestedFacecam: c.suggestedFacecam,
          scorecard,
          videoUrl: vodPath,
          metrics: {
            peakMsgsPerSec: c.peakChatVelocity,
            donationsInWindow: 0,
            donationSum: 0,
            hasGoal: false,
          },
        };
      });

      highlights.sort((a, b) => b.hypeScore - a.hypeScore);

      return NextResponse.json({
        highlights,
        source: "local_vod",
        model: GEMINI_API_KEY ? GEMINI_MODEL : "local-ffmpeg-signal",
      });
    }

    // 2. Raw Chat Log Path: detectHypeMoments + score3ActVirality
    if (rawChatLog) {
      const parsedEvents = parseRawChatLog(rawChatLog);
      const rawHighlights = detectHypeMoments(parsedEvents, 6);
      const highlights = rawHighlights
        .map((h) => {
          const scorecard = score3ActVirality({
            startTime: h.startTime,
            endTime: h.endTime,
            duration: h.duration,
            text: `${h.title}. ${h.hypeReason}`,
            rawScore: h.hypeScore,
          });
          return {
            ...h,
            hypeScore: Math.max(h.hypeScore, scorecard.compositeScore),
            scorecard,
          };
        })
        .sort((a, b) => b.hypeScore - a.hypeScore);

      return NextResponse.json({
        highlights,
        source: "chat_log",
        model: "local-hype-detector",
      });
    }

    // 3. YouTube / Stream URL Path: Gemini Flash via ai.models.generateContent
    if (!GEMINI_API_KEY) {
      return NextResponse.json(
        {
          type: "https://streamly.live/errors/ai-service-unconfigured",
          title: "AI Analysis Service Not Configured",
          status: 503,
          detail:
            "The GEMINI_API_KEY environment variable is not configured. Upload a local MP4/WebM VOD for instant local highlight detection, or configure GEMINI_API_KEY for YouTube URL analysis.",
          code: "ERR_AI_SERVICE_UNCONFIGURED",
          remediation:
            "Upload a local VOD or add GEMINI_API_KEY to your environment variables.",
        },
        { status: 503, headers: { "Content-Type": "application/problem+json" } }
      );
    }

    const targetUri = youtubeUrl || `https://www.youtube.com/watch?v=${videoId}`;
    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `${SYSTEM_PROMPT}\n\nAnalyze this stream video (${targetUri}) and identify the top 3-5 hype moments. Return ONLY raw JSON.`,
            },
            {
              fileData: {
                fileUri: targetUri,
                mimeType: "video/mp4",
              },
            },
          ],
        },
      ],
    });

    const rawText = response.text || "";
    const parsed = parseGeminiJson(rawText);

    if (!parsed || !Array.isArray(parsed.highlights)) {
      return NextResponse.json(
        {
          type: "https://streamly.live/errors/ai-parser-failure",
          title: "AI Analysis Output Unparseable",
          status: 502,
          detail:
            "The AI model returned output that could not be parsed into structured highlight moments.",
          code: "ERR_AI_PARSER_FAILURE",
          rawOutputSample: rawText ? rawText.slice(0, 200) : "empty",
        },
        { status: 502, headers: { "Content-Type": "application/problem+json" } }
      );
    }

    const highlights = parsed.highlights
      .map((h: any, idx: number) => {
        const startTime = Math.max(0, Math.floor(h.startTime || 0));
        const endTime = Math.floor(h.endTime || startTime + 30);
        const duration = Math.max(1, endTime - startTime);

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
          timestampRange: `${formatSecondsToTime(startTime)} - ${formatSecondsToTime(endTime)}`,
          duration,
          hypeReason: h.reason || "AI-detected moment",
          triggerSignals: h.triggerSignals || ["AI_DETECTED"],
          hypeScore: scorecard.compositeScore,
          scorecard,
          videoUrl: targetUri,
          metrics: {
            peakMsgsPerSec: h.peakMsgsPerSec || 0,
            donationsInWindow: h.donationsInWindow || 0,
            donationSum: (h.donationsInWindow || 0) * 50,
            hasGoal: false,
          },
        };
      })
      .sort((a: any, b: any) => b.hypeScore - a.hypeScore);

    return NextResponse.json({ highlights, model: GEMINI_MODEL });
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
