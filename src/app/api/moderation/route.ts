import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { moderateChatMessage } from "@/lib/chatModerator";
import {
  getLogs,
  getPolicy,
  getStats,
  recordLog,
  updateLogAction,
  updatePolicy,
} from "@/lib/moderationStore";
import { getClientIp, TokenBucketRateLimiter } from "@/lib/rateLimiter";
import type { ModerationAction } from "@/types/caadpContracts";

const moderationRateLimiter = new TokenBucketRateLimiter({
  capacity: 120,
  refillRatePerSec: 2,
});

const PostModerationSchema = z.object({
  message: z.string().min(1, "Message is required").max(4000, "Message exceeds 4000 characters"),
  sender: z.string().min(1).max(64).optional().default("Anonymous"),
  channel: z.string().min(1).max(64).optional().default("main"),
  source: z.enum(["tip_message", "chat", "tts_preview"]).optional().default("chat"),
  amountINR: z.number().nonnegative().max(100000).optional(),
});

const PatchPolicySchema = z.object({
  mode: z
    .enum(["strict", "balanced", "permissive", "off", "STRICT", "BALANCED", "RELAXED", "PERMISSIVE", "OFF", "relaxed"])
    .optional(),
  blockLinks: z.boolean().optional(),
  blockTtsInjection: z.boolean().optional(),
  censorCharacter: z.enum(["*", "#"]).optional(),
  censorStyle: z.enum(["asterisks", "redacted"]).optional(),
  customBlockedTerms: z.array(z.string().max(64)).max(200).optional(),
  blocklistWords: z.array(z.string().max(64)).max(200).optional(),
  allowlistWords: z.array(z.string().max(64)).max(200).optional(),
  maxMessageLength: z.number().int().min(20).max(2000).optional(),
  holdThresholdSeverity: z.enum(["low", "medium", "high"]).optional(),
  aiEscalationEnabled: z.boolean().optional(),
});

const PatchLogActionSchema = z.object({
  id: z.string().min(1, "Log entry id is required").max(128),
  action: z.enum(["allow", "censor", "hold", "block", "ALLOW", "CENSOR", "HOLD", "BLOCK"]),
  reviewedBy: z.string().max(64).optional(),
});

const PatchModerationSchema = z.union([
  PatchLogActionSchema,
  z.object({ policy: PatchPolicySchema }),
  PatchPolicySchema,
]);

function problemResponse(params: {
  status: number;
  title: string;
  detail: string;
  type?: string;
  errors?: unknown;
  headers?: Record<string, string>;
}): NextResponse {
  return NextResponse.json(
    {
      type: params.type ?? `https://streamly.app/errors/${params.status}`,
      title: params.title,
      status: params.status,
      detail: params.detail,
      instance: "/api/moderation",
      ...(params.errors ? { errors: params.errors } : {}),
    },
    {
      status: params.status,
      headers: {
        "Content-Type": "application/problem+json",
        ...(params.headers ?? {}),
      },
    }
  );
}

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);
  const rate = moderationRateLimiter.consume(`mod_post_${clientIp}`);
  if (!rate.allowed) {
    return problemResponse({
      status: 429,
      title: "Too Many Requests",
      detail: "Moderation rate limit exceeded. Retry shortly.",
      headers: {
        "Retry-After": String(rate.retryAfterSeconds ?? 1),
      },
    });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return problemResponse({
      status: 400,
      title: "Malformed JSON",
      detail: "Request body must be valid JSON.",
    });
  }

  const parsed = PostModerationSchema.safeParse(body);
  if (!parsed.success) {
    return problemResponse({
      status: 400,
      title: "Validation Failed",
      detail: "Invalid moderation payload.",
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  const { message, sender, channel, source, amountINR } = parsed.data;
  const policy = getPolicy();

  const result = await moderateChatMessage({
    message,
    sender,
    channel,
    source,
    policy,
  });

  const entry = recordLog({
    result,
    senderName: sender,
    channel,
    source,
    amountINR,
  });

  return NextResponse.json({ result, entry }, { status: 200 });
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const limitParam = url.searchParams.get("limit");
  const actionParam = url.searchParams.get("action");

  let limit = 50;
  if (limitParam !== null) {
    const parsedLimit = Number(limitParam);
    if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 200) {
      return problemResponse({
        status: 400,
        title: "Invalid Query Parameter",
        detail: "Query parameter 'limit' must be an integer between 1 and 200.",
      });
    }
    limit = parsedLimit;
  }

  let actionFilter: ModerationAction | undefined;
  if (actionParam !== null) {
    const normalized = actionParam.toLowerCase();
    if (
      normalized !== "allow" &&
      normalized !== "censor" &&
      normalized !== "hold" &&
      normalized !== "block"
    ) {
      return problemResponse({
        status: 400,
        title: "Invalid Query Parameter",
        detail: "Query parameter 'action' must be one of allow, censor, hold, block.",
      });
    }
    actionFilter = normalized;
  }

  return NextResponse.json(
    {
      logs: getLogs(limit, actionFilter),
      stats: getStats(),
      policy: getPolicy(),
    },
    { status: 200 }
  );
}

export async function PATCH(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return problemResponse({
      status: 400,
      title: "Malformed JSON",
      detail: "Request body must be valid JSON.",
    });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return problemResponse({
      status: 400,
      title: "Validation Failed",
      detail: "Request body must be a JSON object.",
    });
  }

  const parsed = PatchModerationSchema.safeParse(body);
  if (!parsed.success) {
    return problemResponse({
      status: 400,
      title: "Validation Failed",
      detail: "Invalid PATCH moderation payload.",
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  const data = parsed.data;

  // Case 1: Approve / Block / Hold a log entry by id
  if ("id" in data && "action" in data) {
    const normalizedAction = data.action.toLowerCase() as ModerationAction;
    const updated = updateLogAction(data.id, normalizedAction, data.reviewedBy ?? "creator");
    if (!updated) {
      return problemResponse({
        status: 404,
        title: "Log Entry Not Found",
        detail: `No moderation log entry found with id '${data.id}'.`,
      });
    }
    return NextResponse.json(
      {
        entry: updated,
        stats: getStats(),
      },
      { status: 200 }
    );
  }

  // Case 2: Update moderation policy
  const policyPatch = "policy" in data ? data.policy : data;
  const updatedPolicy = updatePolicy(policyPatch);

  return NextResponse.json(
    {
      policy: updatedPolicy,
      stats: getStats(),
    },
    { status: 200 }
  );
}
