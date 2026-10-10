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
  thumbnailUrl?: string;
  metrics: {
    peakMsgsPerSec: number;
    donationsInWindow: number;
    donationSum: number;
    hasGoal: boolean;
  };
}

export function formatSecondsToTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const mStr = mins < 10 ? `0${mins}` : `${mins}`;
  const sStr = secs < 10 ? `0${secs}` : `${secs}`;
  return `${mStr}:${sStr}`;
}

export function parseTimeToSeconds(timeStr: string): number {
  const parts = timeStr.trim().split(":");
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
  return parseFloat(timeStr) || 0;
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
 * Detects peak hype moments across stream telemetry using a 20s sliding window
 * and normalized multi-signal weighting:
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

  // Format into HypeHighlight objects
  return selectedPeaks.map((peak, index) => {
    // 30-second clip centered around peak
    let startTime = Math.max(0, Math.floor(peak.centerTime - 12));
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
    } else if (triggerSignals.includes("DONATION_BURST") && triggerSignals.includes("CHAT_VELOCITY") && peak.donoTotal >= 4000) {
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
 * Parses raw JSON or CSV chat/event logs supplied by judges on the fly.
 */
export function parseRawChatLog(
  rawContent: string,
  vodUrl = "/video/bg.mp4"
): StreamEvents {
  const trimmed = rawContent.trim();

  // Try JSON first
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);

      // Full StreamEvents format
      if (parsed.chats && Array.isArray(parsed.chats)) {
        return {
          streamId: parsed.streamId || `uploaded_stream_${Date.now()}`,
          title: parsed.title || "Custom Judge Uploaded Stream",
          creator: parsed.creator || "casetoo",
          vodUrl: parsed.vodUrl || vodUrl,
          duration: parsed.duration || 600,
          chats: parsed.chats,
          donations: parsed.donations || [],
          goals: parsed.goals || [],
        };
      }

      // Array of message items
      if (Array.isArray(parsed)) {
        const chats: ChatMessage[] = [];
        const donations: DonationEvent[] = [];
        let maxTime = 0;

        parsed.forEach((item, idx) => {
          const timestamp =
            typeof item.timestamp === "string"
              ? parseTimeToSeconds(item.timestamp)
              : typeof item.timestamp === "number"
              ? item.timestamp
              : idx * 2;

          maxTime = Math.max(maxTime, timestamp);

          if (item.amount && Number(item.amount) > 0) {
            donations.push({
              id: `upload_d_${idx}`,
              donor: item.donor || item.author || "Judge Supporter",
              amount: Number(item.amount),
              message: item.message || item.text || "",
              timestamp,
            });
          }

          chats.push({
            id: `upload_c_${idx}`,
            author: item.author || item.user || `User_${idx}`,
            text: item.text || item.message || "",
            timestamp,
          });
        });

        return {
          streamId: `uploaded_stream_${Date.now()}`,
          title: "Custom Judge Uploaded Stream",
          creator: "casetoo",
          vodUrl,
          duration: Math.max(maxTime + 10, 60),
          chats,
          donations,
          goals: [],
        };
      }
    } catch {
      // Fall through to CSV parsing
    }
  }

  // Parse CSV or newline-delimited logs
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const chats: ChatMessage[] = [];
  const donations: DonationEvent[] = [];
  let maxTime = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Skip CSV header if present
    if (i === 0 && (line.toLowerCase().includes("timestamp") || line.toLowerCase().includes("time"))) {
      continue;
    }

    // Check for comma, semicolon, or tab separation
    const delimiter = line.includes("\t") ? "\t" : line.includes(";") ? ";" : ",";
    const parts = line.split(delimiter).map((p) => p.trim().replace(/^["']|["']$/g, ""));

    if (parts.length >= 2) {
      const rawTime = parts[0];
      const timestamp = parseTimeToSeconds(rawTime);
      maxTime = Math.max(maxTime, timestamp);

      const author = parts[1] || `User_${i}`;
      const text = parts[2] || "";
      const rawAmount = parts[3];

      if (rawAmount && !isNaN(parseFloat(rawAmount)) && parseFloat(rawAmount) > 0) {
        donations.push({
          id: `upload_d_${i}`,
          donor: author,
          amount: parseFloat(rawAmount),
          message: text,
          timestamp,
        });
      }

      chats.push({
        id: `upload_c_${i}`,
        author,
        text,
        timestamp,
      });
    } else {
      // Plain text format: "[00:45] Author: Message"
      const match = line.match(/\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s*(?:([^:]+):)?\s*(.*)/);
      if (match) {
        const timestamp = parseTimeToSeconds(match[1]);
        maxTime = Math.max(maxTime, timestamp);
        const author = match[2]?.trim() || `User_${i}`;
        const text = match[3]?.trim() || "";
        chats.push({
          id: `upload_c_${i}`,
          author,
          text,
          timestamp,
        });
      }
    }
  }

  return {
    streamId: `uploaded_stream_${Date.now()}`,
    title: "Custom Judge Event Log",
    creator: "casetoo",
    vodUrl,
    duration: Math.max(maxTime + 10, 60),
    chats,
    donations,
    goals: [],
  };
}

export { sampleStreamEvents };
