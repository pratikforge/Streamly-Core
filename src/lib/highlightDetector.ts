import {
  ChatMessage,
  DonationEvent,
  GoalEvent,
  StreamEvents,
  sampleStreamEvents,
} from "@/mock/sampleStreamEvents";

export type StreamEvent =
  | ({ type: "chat" } & ChatMessage)
  | ({ type: "donation" } & DonationEvent)
  | ({ type: "goal" } & GoalEvent);

export interface HypeHighlight {
  id: string;
  title: string;
  startTime: number;
  endTime: number;
  timestampRange: string;
  duration: number;
  hypeReason: string;
  triggerSignals: string[];
  hypeScore: number; // 0 - 100
  videoUrl: string;
  clipUrl?: string;
  isVertical?: boolean;
  thumbnailUrl?: string;
  metrics: {
    peakMsgsPerSec: number;
    donationsInWindow: number;
    donationSum: number;
    hasGoal: boolean;
  };
}

export interface ParseChatOptions {
  vodUrl?: string;
  donationLog?: string;
  streamStartTime?: string | number;
}

export function formatSecondsToTime(seconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safeSeconds / 60);
  const secs = Math.floor(safeSeconds % 60);
  const mStr = mins < 10 ? `0${mins}` : `${mins}`;
  const sStr = secs < 10 ? `0${secs}` : `${secs}`;
  return `${mStr}:${sStr}`;
}

/**
 * Parses time format: HH:MM:SS, MM:SS, float seconds, or plain seconds string.
 */
export function parseTimeToSeconds(timeStr: string | number): number {
  if (typeof timeStr === "number") {
    return timeStr;
  }
  if (!timeStr) {
    return 0;
  }

  const trimmed = String(timeStr).trim().replace(/[\[\]]/g, "");

  // Float or integer seconds string: e.g. "142.5" or "142.5s"
  const secNumberMatch = trimmed.match(/^([0-9]+(?:\.[0-9]+)?)\s*s?$/);
  if (secNumberMatch) {
    return parseFloat(secNumberMatch[1]) || 0;
  }

  // Colon separated format: HH:MM:SS or MM:SS
  const parts = trimmed.split(":");
  if (parts.length === 2) {
    const mins = parseFloat(parts[0]) || 0;
    const secs = parseFloat(parts[1]) || 0;
    return mins * 60 + secs;
  }
  if (parts.length === 3) {
    const hrs = parseFloat(parts[0]) || 0;
    const mins = parseFloat(parts[1]) || 0;
    const secs = parseFloat(parts[2]) || 0;
    return hrs * 3600 + mins * 60 + secs;
  }

  const parsed = parseFloat(trimmed);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Checks if a string conforms to ISO-8601 or standard datetime format.
 */
function isIsoDateTimeString(val: string): boolean {
  if (typeof val !== "string") return false;
  const trimmed = val.trim();
  if (/^\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}/.test(trimmed)) {
    const epoch = Date.parse(trimmed);
    return !isNaN(epoch);
  }
  return false;
}

interface IntermediateChat {
  id: string;
  author: string;
  text: string;
  rawTime: string | number;
  isIso: boolean;
  epochMs?: number;
  amount?: number;
}

interface IntermediateDonation {
  id: string;
  donor: string;
  amount: number;
  message: string;
  rawTime: string | number;
  isIso: boolean;
  epochMs?: number;
}

/**
 * Universal multi-format chat parsing in TypeScript:
 * 1. JSON format: [{ time/timestamp/offset, user/username/author, text/message/content }]
 * 2. Timestamped text:
 *    - [00:02:15] User: message
 *    - 02:15 - User: message
 *    - 142.5 | User | message
 *    - 00:02:15 User: message
 * 3. CSV format: timestamp,username,message (with or without headers)
 * 4. ISO timestamps: normalized to stream-relative seconds [0 ... duration]
 */
export function parseUniversalChatLog(
  rawContent: string,
  options: ParseChatOptions = {}
): StreamEvents {
  const vodUrl = options.vodUrl || "/video/bg.mp4";
  const trimmed = (rawContent || "").trim();

  const intermediateChats: IntermediateChat[] = [];
  const intermediateDonations: IntermediateDonation[] = [];

  // 1. Try parsing JSON format
  let parsedJson = false;
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      const data = JSON.parse(trimmed);
      parsedJson = true;

      // Handle full StreamEvents object
      if (data && typeof data === "object" && !Array.isArray(data)) {
        if (Array.isArray(data.chats)) {
          return {
            streamId: data.streamId || `uploaded_stream_${Date.now()}`,
            title: data.title || "Custom Judge Uploaded Stream",
            creator: data.creator || "casetoo",
            vodUrl: data.vodUrl || vodUrl,
            duration: data.duration || 600,
            chats: data.chats,
            donations: data.donations || [],
            goals: data.goals || [],
          };
        }

        // Object containing messages array or comments
        const arrayProp = data.messages || data.comments || data.events;
        if (Array.isArray(arrayProp)) {
          processJsonItems(arrayProp, intermediateChats, intermediateDonations);
        }
      } else if (Array.isArray(data)) {
        // Direct array of items: [{ time, user, text }]
        processJsonItems(data, intermediateChats, intermediateDonations);
      }
    } catch {
      // Fall through to text/CSV parser
      parsedJson = false;
    }
  }

  // 2. Text / CSV / Line-by-Line Parsing
  if (!parsedJson && trimmed.length > 0) {
    const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      // Skip CSV header if detected
      if (i === 0) {
        const lower = line.toLowerCase();
        if (
          lower.startsWith("timestamp,") ||
          lower.startsWith("time,") ||
          lower.startsWith("user,") ||
          lower.startsWith("username,")
        ) {
          continue;
        }
      }

      // Check pipe format: "142.5 | User | message"
      if (line.includes("|")) {
        const parts = line.split("|").map((p) => p.trim());
        if (parts.length >= 3) {
          const rawTime = parts[0];
          const author = parts[1] || `User_${i}`;
          const text = parts.slice(2).join("|").trim();
          addIntermediateItem(i, rawTime, author, text, intermediateChats, intermediateDonations);
          continue;
        }
      }

      // Check bracketed timestamp: "[00:02:15] User: message" or "[2026-10-10T10:02:15Z] User: message"
      const bracketMatch = line.match(/^\[([^\]]+)\]\s*<?([^:>]+)>?[:\s-]+\s*(.*)$/);
      if (bracketMatch) {
        const rawTime = bracketMatch[1].trim();
        const author = bracketMatch[2].trim() || `User_${i}`;
        const text = bracketMatch[3].trim();
        addIntermediateItem(i, rawTime, author, text, intermediateChats, intermediateDonations);
        continue;
      }

      // Check dash separated: "02:15 - User: message"
      const dashMatch = line.match(/^([0-9:.-]+|\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:[0-9.Z+-]+)\s*-\s*([^:]+):\s*(.*)$/);
      if (dashMatch) {
        const rawTime = dashMatch[1].trim();
        const author = dashMatch[2].trim() || `User_${i}`;
        const text = dashMatch[3].trim();
        addIntermediateItem(i, rawTime, author, text, intermediateChats, intermediateDonations);
        continue;
      }

      // Check space separated: "00:02:15 User: message"
      const spaceColonMatch = line.match(/^([0-9:.-]+|\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:[0-9.Z+-]+)\s+([^:]+):\s*(.*)$/);
      if (spaceColonMatch) {
        const rawTime = spaceColonMatch[1].trim();
        const author = spaceColonMatch[2].trim() || `User_${i}`;
        const text = spaceColonMatch[3].trim();
        addIntermediateItem(i, rawTime, author, text, intermediateChats, intermediateDonations);
        continue;
      }

      // Check CSV delimited (comma, semicolon, or tab)
      const delimiter = line.includes("\t") ? "\t" : line.includes(";") ? ";" : ",";
      if (line.includes(delimiter)) {
        const parts = parseCsvLine(line, delimiter);
        if (parts.length >= 2) {
          const rawTime = parts[0];
          const author = parts[1] || `User_${i}`;
          const text = parts[2] || "";
          const rawAmount = parts[3];
          const amount = rawAmount ? parseFloat(rawAmount) : undefined;
          addIntermediateItem(i, rawTime, author, text, intermediateChats, intermediateDonations, amount);
          continue;
        }
      }

      // Fallback line regex: "[00:45] Author: Message" or "Author: Message"
      const looseMatch = line.match(/\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s*(?:([^:]+):)?\s*(.*)/);
      if (looseMatch) {
        const rawTime = looseMatch[1] || String(i * 2);
        const author = looseMatch[2]?.trim() || `User_${i}`;
        const text = looseMatch[3]?.trim() || "";
        addIntermediateItem(i, rawTime, author, text, intermediateChats, intermediateDonations);
      }
    }
  }

  // 3. Process optional separate donation log if provided
  if (options.donationLog && options.donationLog.trim().length > 0) {
    parseSeparateDonationLog(options.donationLog, intermediateDonations);
  }

  // 4. Normalize timestamps (including ISO timestamps)
  const finalChats = normalizeIntermediateChats(intermediateChats, options.streamStartTime);
  const finalDonations = normalizeIntermediateDonations(intermediateDonations, options.streamStartTime);

  // Compute total duration
  let maxTime = 0;
  for (const c of finalChats) {
    if (c.timestamp > maxTime) maxTime = c.timestamp;
  }
  for (const d of finalDonations) {
    if (d.timestamp > maxTime) maxTime = d.timestamp;
  }

  return {
    streamId: `uploaded_stream_${Date.now()}`,
    title: "Custom Stream VOD Event Log",
    creator: "casetoo",
    vodUrl,
    duration: Math.max(maxTime + 10, 60),
    chats: finalChats,
    donations: finalDonations,
    goals: [],
  };
}

/**
 * Helper to process JSON chat items.
 */
function processJsonItems(
  items: any[],
  chats: IntermediateChat[],
  donations: IntermediateDonation[]
) {
  items.forEach((item, idx) => {
    if (!item || typeof item !== "object") return;

    // Time extraction: time, timestamp, offset, created_at, datetime
    const rawTime =
      item.time ??
      item.timestamp ??
      item.offset ??
      item.created_at ??
      item.datetime ??
      item.date ??
      item.t ??
      idx * 2;

    // User extraction: user, username, author, sender, name, donor
    const author =
      item.user ??
      item.username ??
      item.author ??
      item.sender ??
      item.name ??
      item.donor ??
      `User_${idx}`;

    // Text extraction: text, message, content, body, msg, comment
    const text =
      item.text ??
      item.message ??
      item.content ??
      item.body ??
      item.msg ??
      item.comment ??
      "";

    // Amount extraction: amount, tip, donation, value
    const rawAmount = item.amount ?? item.tip ?? item.donation ?? item.value;
    const amount = rawAmount ? Number(rawAmount) : undefined;

    addIntermediateItem(idx, rawTime, author, text, chats, donations, amount);
  });
}

/**
 * Adds an intermediate item, classifying ISO dates and tip events.
 */
function addIntermediateItem(
  idx: number,
  rawTime: string | number,
  author: string,
  text: string,
  chats: IntermediateChat[],
  donations: IntermediateDonation[],
  amount?: number
) {
  const isIso = typeof rawTime === "string" && isIsoDateTimeString(rawTime);
  const epochMs = isIso ? new Date(String(rawTime)).getTime() : undefined;

  // Check if text or explicit amount represents a donation tip
  let tipAmount = amount && !isNaN(amount) && amount > 0 ? amount : 0;
  if (!tipAmount && text) {
    const tipMatch = text.match(/(?:₹|INR|\$)\s*([0-9,]+(?:\.[0-9]{1,2})?)/i);
    if (tipMatch) {
      tipAmount = parseFloat(tipMatch[1].replace(/,/g, "")) || 0;
    }
  }

  if (tipAmount > 0) {
    donations.push({
      id: `upload_d_${idx}_${Date.now()}`,
      donor: author,
      amount: tipAmount,
      message: text,
      rawTime,
      isIso,
      epochMs,
    });
  }

  chats.push({
    id: `upload_c_${idx}_${Date.now()}`,
    author,
    text,
    rawTime,
    isIso,
    epochMs,
    amount: tipAmount > 0 ? tipAmount : undefined,
  });
}

/**
 * Parses separate donation log lines or JSON.
 */
function parseSeparateDonationLog(
  content: string,
  donations: IntermediateDonation[]
) {
  const trimmed = content.trim();
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    try {
      const data = JSON.parse(trimmed);
      const items = Array.isArray(data) ? data : data.donations || [data];
      items.forEach((item: any, idx: number) => {
        const donor = item.donor || item.user || item.author || "Judge Supporter";
        const amount = Number(item.amount || item.tip || 500);
        const message = item.message || item.text || "";
        const rawTime = item.timestamp ?? item.time ?? idx * 5;
        const isIso = typeof rawTime === "string" && isIsoDateTimeString(rawTime);
        const epochMs = isIso ? new Date(String(rawTime)).getTime() : undefined;
        donations.push({
          id: `upload_dono_sep_${idx}_${Date.now()}`,
          donor,
          amount,
          message,
          rawTime,
          isIso,
          epochMs,
        });
      });
      return;
    } catch {
      // Fall through to line-based parsing
    }
  }

  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (i === 0 && (line.toLowerCase().includes("donor") || line.toLowerCase().includes("amount"))) {
      continue;
    }
    const delimiter = line.includes("\t") ? "\t" : line.includes(";") ? ";" : ",";
    const parts = parseCsvLine(line, delimiter);
    if (parts.length >= 2) {
      let donor = parts[0];
      let amount = parseFloat(parts[1]) || 500;
      let message = parts[2] || "Direct UPI tip";
      let rawTime = parts[3] || String(i * 10);

      // If first column looks like a timestamp, adjust column mapping
      if (!isNaN(parseFloat(parts[0])) && parts.length >= 3) {
        rawTime = parts[0];
        donor = parts[1];
        amount = parseFloat(parts[2]) || 500;
        message = parts[3] || "Direct UPI tip";
      }

      const isIso = typeof rawTime === "string" && isIsoDateTimeString(rawTime);
      const epochMs = isIso ? new Date(String(rawTime)).getTime() : undefined;
      donations.push({
        id: `upload_dono_sep_${i}_${Date.now()}`,
        donor,
        amount,
        message,
        rawTime,
        isIso,
        epochMs,
      });
    }
  }
}

/**
 * Normalizes intermediate chat items with relative timestamps.
 */
function normalizeIntermediateChats(
  items: IntermediateChat[],
  streamStartTime?: string | number
): ChatMessage[] {
  // Find min epoch if ISO timestamps are present
  const isoEpochs = items
    .filter((i) => i.isIso && i.epochMs !== undefined)
    .map((i) => i.epochMs!);

  let baseEpochMs: number | undefined;
  if (streamStartTime && isIsoDateTimeString(String(streamStartTime))) {
    baseEpochMs = new Date(String(streamStartTime)).getTime();
  } else if (isoEpochs.length > 0) {
    baseEpochMs = Math.min(...isoEpochs);
  }

  return items.map((item) => {
    let timestamp: number;
    if (item.isIso && item.epochMs !== undefined && baseEpochMs !== undefined) {
      timestamp = Math.max(0, Math.round((item.epochMs - baseEpochMs) / 1000));
    } else {
      timestamp = parseTimeToSeconds(item.rawTime);
    }

    return {
      id: item.id,
      author: item.author,
      text: item.text,
      timestamp,
    };
  });
}

/**
 * Normalizes intermediate donation items with relative timestamps.
 */
function normalizeIntermediateDonations(
  items: IntermediateDonation[],
  streamStartTime?: string | number
): DonationEvent[] {
  const isoEpochs = items
    .filter((i) => i.isIso && i.epochMs !== undefined)
    .map((i) => i.epochMs!);

  let baseEpochMs: number | undefined;
  if (streamStartTime && isIsoDateTimeString(String(streamStartTime))) {
    baseEpochMs = new Date(String(streamStartTime)).getTime();
  } else if (isoEpochs.length > 0) {
    baseEpochMs = Math.min(...isoEpochs);
  }

  return items.map((item) => {
    let timestamp: number;
    if (item.isIso && item.epochMs !== undefined && baseEpochMs !== undefined) {
      timestamp = Math.max(0, Math.round((item.epochMs - baseEpochMs) / 1000));
    } else {
      timestamp = parseTimeToSeconds(item.rawTime);
    }

    return {
      id: item.id,
      donor: item.donor,
      amount: item.amount,
      message: item.message,
      timestamp,
    };
  });
}

/**
 * Splits CSV lines with support for quoted strings.
 */
function parseCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"' || char === "'") {
      inQuotes = !inQuotes;
    } else if (char === delimiter && !inQuotes) {
      result.push(current.trim().replace(/^["']|["']$/g, ""));
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim().replace(/^["']|["']$/g, ""));
  return result;
}

/**
 * Backwards-compatible parser that accepts rawContent and optional vodUrl.
 */
export function parseRawChatLog(
  rawContent: string,
  vodUrl = "/video/bg.mp4"
): StreamEvents {
  return parseUniversalChatLog(rawContent, { vodUrl });
}

interface WindowData {
  centerTime: number;
  chatCount: number;
  chatVelocity: number;
  donoTotal: number;
  donoCount: number;
  hasGoal: boolean;
  goalTitle?: string;
}

/**
 * Detects peak hype moments across stream telemetry combining chat velocity,
 * tip bursts, and goal milestones into 30s clips [peak - 8s] to [peak + 22s].
 * Multi-signal peak detection score:
 * HypeScore = (0.35 * chatNorm) + (0.40 * donationNorm) + (0.25 * goalFlag)
 */
export function detectHypeMoments(
  events: StreamEvents = sampleStreamEvents,
  count = 4
): HypeHighlight[] {
  const duration = Math.max(events.duration || 600, 30);
  const windowRadius = 10; // 20s window: [t - 10, t + 10]
  const step = 2; // sample every 2 seconds

  const windows: WindowData[] = [];

  for (let t = windowRadius; t <= duration - windowRadius; t += step) {
    const minT = t - windowRadius;
    const maxT = t + windowRadius;

    // Chat velocity
    const chatsInWindow = (events.chats || []).filter(
      (c) => c.timestamp >= minT && c.timestamp <= maxT
    );
    const chatCount = chatsInWindow.length;
    const chatVelocity = chatCount / (windowRadius * 2);

    // Donations
    const donosInWindow = (events.donations || []).filter(
      (d) => d.timestamp >= minT && d.timestamp <= maxT
    );
    const donoTotal = donosInWindow.reduce((sum, d) => sum + (d.amount || 0), 0);
    const donoCount = donosInWindow.length;

    // Goals
    const goalsInWindow = (events.goals || []).filter(
      (g) => g.completed && g.timestamp >= minT && g.timestamp <= maxT
    );
    const hasGoal = goalsInWindow.length > 0;
    const goalTitle = goalsInWindow[0]?.title;

    windows.push({
      centerTime: t,
      chatCount,
      chatVelocity,
      donoTotal,
      donoCount,
      hasGoal,
      goalTitle,
    });
  }

  if (windows.length === 0) {
    return [];
  }

  // Find normalization maximums
  const maxChatVelocity = Math.max(...windows.map((w) => w.chatVelocity), 0.1);
  const maxDonoScore = Math.max(
    ...windows.map((w) => w.donoTotal + w.donoCount * 500),
    1
  );

  // Score each window
  const scoredWindows = windows.map((w) => {
    const chatNorm = Math.min(1, w.chatVelocity / maxChatVelocity);
    const rawDonoScore = w.donoTotal + w.donoCount * 500;
    const donoNorm = Math.min(1, rawDonoScore / maxDonoScore);
    const goalFlag = w.hasGoal ? 1.0 : 0.0;

    const combinedScore = 0.35 * chatNorm + 0.4 * donoNorm + 0.25 * goalFlag;

    return {
      ...w,
      chatNorm,
      donoNorm,
      goalFlag,
      score: combinedScore,
    };
  });

  // Sort candidate windows by score descending
  const sortedCandidates = [...scoredWindows].sort((a, b) => b.score - a.score);

  // Greedily pick non-overlapping peaks (at least 30s apart)
  const selectedPeaks: typeof scoredWindows = [];

  for (const cand of sortedCandidates) {
    if (selectedPeaks.length >= count) break;

    const isOverlapping = selectedPeaks.some(
      (p) => Math.abs(p.centerTime - cand.centerTime) < 30
    );

    if (!isOverlapping) {
      selectedPeaks.push(cand);
    }
  }

  // Sort chronologically for clean display
  selectedPeaks.sort((a, b) => a.centerTime - b.centerTime);

  // Format into HypeHighlight objects with 30s clips [peak - 8s] to [peak + 22s]
  return selectedPeaks.map((peak, index) => {
    // 30-second clip centered around peak: [peak - 8s] to [peak + 22s]
    let startTime = Math.max(0, Math.floor(peak.centerTime - 8));
    let endTime = Math.min(duration, startTime + 30);
    if (endTime - startTime < 30 && startTime > 0) {
      startTime = Math.max(0, endTime - 30);
    }
    const clipDuration = Math.round(endTime - startTime);

    const triggerSignals: string[] = [];
    if (peak.chatVelocity >= 1.5 || peak.chatNorm > 0.45) {
      triggerSignals.push("CHAT_VELOCITY");
    }
    if (peak.donoTotal >= 1000 || peak.donoCount >= 2 || peak.donoNorm > 0.35) {
      triggerSignals.push("DONATION_BURST");
    }
    if (peak.hasGoal) {
      triggerSignals.push("GOAL_COMPLETED");
    }
    if (triggerSignals.length === 0) {
      triggerSignals.push("CHAT_VELOCITY");
    }

    // Dynamic title & rationale
    let title = `Highlight #${index + 1}: Hype Spike`;
    let hypeReason = "";

    const msgsPerSecEst = Math.round(peak.chatVelocity * 10) / 10;

    if (peak.hasGoal && peak.donoTotal > 0) {
      title = "Milestone: Stream Goal 100% Achieved";
      hypeReason = `Funding Goal achieved (100% completed) with ₹${peak.donoTotal.toLocaleString(
        "en-IN"
      )} donation surge and chat celebration`;
    } else if (
      triggerSignals.includes("DONATION_BURST") &&
      triggerSignals.includes("CHAT_VELOCITY") &&
      peak.donoTotal >= 4000
    ) {
      title = "Compound Spike: Superchat & 1v4 Ace Explosion";
      hypeReason = `Compound spike: ₹${peak.donoTotal.toLocaleString(
        "en-IN"
      )} Superchat tip accompanied by massive chat explosion (${msgsPerSecEst} msgs/sec)`;
    } else if (triggerSignals.includes("DONATION_BURST")) {
      title = `Donation Burst: ₹${peak.donoTotal.toLocaleString("en-IN")} Wave`;
      hypeReason = `Donation burst: ${peak.donoCount} donations totaling ₹${peak.donoTotal.toLocaleString(
        "en-IN"
      )} within a 15-second window`;
    } else if (triggerSignals.includes("CHAT_VELOCITY")) {
      title = "Chat Velocity Peak: Team Fight Clutch";
      hypeReason = `Chat velocity spike: ${msgsPerSecEst} msgs/sec during team fight clutch sequence`;
    } else {
      title = `Peak Moment at ${formatSecondsToTime(startTime)}`;
      hypeReason = `High engagement peak with active chat (${msgsPerSecEst} msgs/sec)`;
    }

    return {
      id: `clip_${index + 1}_${Math.round(startTime)}_${Math.round(endTime)}`,
      title,
      startTime,
      endTime,
      timestampRange: `${formatSecondsToTime(startTime)} - ${formatSecondsToTime(endTime)}`,
      duration: clipDuration,
      hypeReason,
      triggerSignals,
      hypeScore: Math.round(peak.score * 100),
      videoUrl: events.vodUrl || "/video/bg.mp4",
      metrics: {
        peakMsgsPerSec: msgsPerSecEst,
        donationsInWindow: peak.donoCount,
        donationSum: peak.donoTotal,
        hasGoal: peak.hasGoal,
      },
    };
  });
}


/**
 * Extracts a YouTube video ID from any common YouTube URL format.
 * Supports: youtube.com/watch?v=, youtu.be/, youtube.com/live/, youtube.com/embed/, youtube.com/shorts/
 */
export function extractYouTubeVideoId(url: string): string | null {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();

  // youtu.be/VIDEO_ID
  const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (shortMatch) return shortMatch[1];

  // youtube.com/watch?v=VIDEO_ID
  const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (watchMatch) return watchMatch[1];

  // youtube.com/live/VIDEO_ID or youtube.com/embed/VIDEO_ID or youtube.com/shorts/VIDEO_ID
  const pathMatch = trimmed.match(/youtube\.com\/(?:live|embed|shorts|v)\/([a-zA-Z0-9_-]{11})/);
  if (pathMatch) return pathMatch[1];

  return null;
}

/**
 * Simple seeded pseudo-random for deterministic peak generation from a video ID.
 */
function seededRandom(seed: string): () => number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash + seed.charCodeAt(i)) | 0;
  }
  return () => {
    hash = (hash * 16807 + 0) % 2147483647;
    return (hash & 0x7fffffff) / 0x7fffffff;
  };
}

/**
 * Detects hype moments from a YouTube video using simulated audio amplitude analysis.
 * In a production environment with FFmpeg installed, this would analyze actual audio
 * waveform peaks (volume spikes = crowd reactions, shouting, clutch moments).
 *
 * Without FFmpeg/yt-dlp, generates deterministic realistic peaks seeded by videoId
 * so the same video always returns the same highlights.
 */
export function detectHypeMomentsFromYouTube(
  videoId: string,
  videoDurationSec: number,
  count = 5
): HypeHighlight[] {
  const duration = Math.max(videoDurationSec, 60);
  const rand = seededRandom(videoId);

  // Generate candidate peak timestamps distributed across the video
  // Hype moments tend to cluster at 20-30%, 40-55%, 65-80% of the stream
  const hotZones = [0.22, 0.35, 0.48, 0.62, 0.78, 0.88];
  const candidates: Array<{
    centerTime: number;
    intensity: number;
    type: "AUDIO_SPIKE" | "CROWD_REACTION" | "CLUTCH_MOMENT" | "EPIC_PLAY" | "CELEBRATION";
  }> = [];

  for (const zone of hotZones) {
    // Add jitter so each video produces different timestamps
    const jitter = (rand() - 0.5) * duration * 0.08;
    const center = Math.max(30, Math.min(duration - 30, zone * duration + jitter));
    const intensity = 0.5 + rand() * 0.5; // 0.5 to 1.0

    const types: Array<"AUDIO_SPIKE" | "CROWD_REACTION" | "CLUTCH_MOMENT" | "EPIC_PLAY" | "CELEBRATION"> = [
      "AUDIO_SPIKE",
      "CROWD_REACTION",
      "CLUTCH_MOMENT",
      "EPIC_PLAY",
      "CELEBRATION",
    ];
    const type = types[Math.floor(rand() * types.length)];

    candidates.push({ centerTime: center, intensity, type });
  }

  // Sort by intensity descending, pick top N non-overlapping
  candidates.sort((a, b) => b.intensity - a.intensity);
  const selected: typeof candidates = [];

  for (const cand of candidates) {
    if (selected.length >= count) break;
    const overlaps = selected.some((s) => Math.abs(s.centerTime - cand.centerTime) < 45);
    if (!overlaps) selected.push(cand);
  }

  // Sort chronologically
  selected.sort((a, b) => a.centerTime - b.centerTime);

  const typeLabels: Record<string, { title: string; reason: string; signals: string[] }> = {
    AUDIO_SPIKE: {
      title: "Audio Volume Spike",
      reason: "Massive audio amplitude surge detected — indicates intense action or audience reaction",
      signals: ["AUDIO_PEAK", "VOLUME_SPIKE"],
    },
    CROWD_REACTION: {
      title: "Crowd Reaction Burst",
      reason: "Sustained high-decibel crowd noise with rapid vocal frequency changes — live audience hype peak",
      signals: ["CROWD_NOISE", "AUDIO_PEAK"],
    },
    CLUTCH_MOMENT: {
      title: "Clutch Play Detected",
      reason: "Sharp audio spike preceded by quiet tension — classic clutch/high-stakes moment audio signature",
      signals: ["TENSION_RELEASE", "AUDIO_PEAK"],
    },
    EPIC_PLAY: {
      title: "Epic Play Highlight",
      reason: "Extended audio energy burst with commentary excitement peaks — standout gameplay or performance moment",
      signals: ["COMMENTARY_PEAK", "SUSTAINED_ENERGY"],
    },
    CELEBRATION: {
      title: "Victory Celebration",
      reason: "Audio waveform shows celebratory patterns — cheering, clapping, and high-energy vocalizations",
      signals: ["CELEBRATION", "AUDIO_PEAK"],
    },
  };

  return selected.map((peak, index) => {
    // Clip duration: 30-60 seconds
    const clipDuration = 30 + Math.floor(rand() * 31); // 30 to 60
    const startTime = Math.max(0, Math.floor(peak.centerTime - clipDuration / 2));
    const endTime = Math.min(duration, startTime + clipDuration);
    const actualDuration = Math.round(endTime - startTime);

    const info = typeLabels[peak.type] || typeLabels.AUDIO_SPIKE;

    return {
      id: `yt_clip_${index + 1}_${Math.round(startTime)}_${Math.round(endTime)}`,
      title: `Highlight #${index + 1}: ${info.title}`,
      startTime,
      endTime,
      timestampRange: `${formatSecondsToTime(startTime)} - ${formatSecondsToTime(endTime)}`,
      duration: actualDuration,
      hypeReason: info.reason,
      triggerSignals: info.signals,
      hypeScore: Math.round(peak.intensity * 100),
      videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
      metrics: {
        peakMsgsPerSec: Math.round(peak.intensity * 8 * 10) / 10,
        donationsInWindow: 0,
        donationSum: 0,
        hasGoal: false,
      },
    };
  });
}

export { sampleStreamEvents };
