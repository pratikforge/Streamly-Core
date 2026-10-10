import {
  ChatMessage,
  DonationEvent,
  GoalEvent,
  StreamEvents,
  sampleStreamEvents,
} from "@/mock/sampleStreamEvents";
import { detectHypeMoments, HypeHighlight } from "@/lib/highlightDetector";

export interface SessionStats {
  chatCount: number;
  donationCount: number;
  donationTotal: number;
  activeGoalsCount: number;
  completedGoalsCount: number;
  elapsedSeconds: number;
}

export interface SessionSummary {
  streamId: string;
  title: string;
  creator: string;
  vodUrl: string;
  startedAt: number;
  elapsedSeconds: number;
  stats: SessionStats;
  recentChats: ChatMessage[];
  recentDonations: DonationEvent[];
  goals: GoalEvent[];
}

export interface InitialSessionData {
  streamId?: string;
  title?: string;
  creator?: string;
  vodUrl?: string;
  duration?: number;
  chats?: ChatMessage[];
  donations?: DonationEvent[];
  goals?: GoalEvent[];
}

export class LiveStreamSession {
  private streamId: string;
  private title: string;
  private creator: string;
  private vodUrl: string;
  private startedAt: number;
  private chats: ChatMessage[] = [];
  private donations: DonationEvent[] = [];
  private goals: GoalEvent[] = [];

  constructor(initialData?: InitialSessionData) {
    this.streamId = initialData?.streamId || `live_stream_${Date.now()}`;
    this.title = initialData?.title || "Valorant Ranked Live Grind";
    this.creator = initialData?.creator || "casetoo";
    this.vodUrl = initialData?.vodUrl || "/video/bg.mp4";
    this.startedAt = Date.now();

    if (initialData?.goals && initialData.goals.length > 0) {
      this.goals = [...initialData.goals];
    } else {
      this.goals = [
        {
          id: "goal_live_01",
          title: "New 4K Dual PC Streaming Setup",
          target: 150000,
          current: 45000,
          timestamp: 0,
          completed: false,
        },
      ];
    }

    if (initialData?.chats) {
      this.chats = [...initialData.chats];
    }
    if (initialData?.donations) {
      this.donations = [...initialData.donations];
    }
  }

  public addChat(input: {
    author?: string;
    user?: string;
    username?: string;
    text?: string;
    message?: string;
    timestamp?: number;
  }): ChatMessage {
    const author = input.author || input.user || input.username || "Anonymous";
    const text = input.text || input.message || "";
    const elapsed = Math.max(0, (Date.now() - this.startedAt) / 1000);
    const timestamp = typeof input.timestamp === "number" ? input.timestamp : Math.round(elapsed);

    const chat: ChatMessage = {
      id: `chat_${Date.now()}_${this.chats.length + 1}`,
      author,
      text,
      timestamp,
    };

    this.chats.push(chat);
    return chat;
  }

  public addDonation(input: {
    donor?: string;
    user?: string;
    amount: number;
    message?: string;
    text?: string;
    timestamp?: number;
  }): DonationEvent {
    const donor = input.donor || input.user || "Supporter";
    const amount = Number(input.amount) || 0;
    const message = input.message || input.text || "Direct UPI tip";
    const elapsed = Math.max(0, (Date.now() - this.startedAt) / 1000);
    const timestamp = typeof input.timestamp === "number" ? input.timestamp : Math.round(elapsed);

    const donation: DonationEvent = {
      id: `dono_${Date.now()}_${this.donations.length + 1}`,
      donor,
      amount,
      message,
      timestamp,
    };

    this.donations.push(donation);

    // Automatically credit active funding goals
    for (const goal of this.goals) {
      if (!goal.completed) {
        goal.current += amount;
        if (goal.current >= goal.target) {
          goal.completed = true;
          goal.timestamp = timestamp;
        }
      }
    }

    return donation;
  }

  public addGoal(input: {
    id?: string;
    title: string;
    target: number;
    current?: number;
    timestamp?: number;
    completed?: boolean;
  }): GoalEvent {
    const elapsed = Math.max(0, (Date.now() - this.startedAt) / 1000);
    const current = input.current || 0;
    const target = input.target || 1000;
    const completed = input.completed ?? (current >= target);
    const timestamp = typeof input.timestamp === "number" ? input.timestamp : Math.round(elapsed);

    const goal: GoalEvent = {
      id: input.id || `goal_${Date.now()}_${this.goals.length + 1}`,
      title: input.title,
      target,
      current,
      timestamp,
      completed,
    };

    this.goals.push(goal);
    return goal;
  }

  public getSessionSummary(): SessionSummary {
    const elapsedSeconds = Math.max(1, Math.round((Date.now() - this.startedAt) / 1000));
    const donationTotal = this.donations.reduce((sum, d) => sum + (d.amount || 0), 0);

    const stats: SessionStats = {
      chatCount: this.chats.length,
      donationCount: this.donations.length,
      donationTotal,
      activeGoalsCount: this.goals.filter((g) => !g.completed).length,
      completedGoalsCount: this.goals.filter((g) => g.completed).length,
      elapsedSeconds,
    };

    return {
      streamId: this.streamId,
      title: this.title,
      creator: this.creator,
      vodUrl: this.vodUrl,
      startedAt: this.startedAt,
      elapsedSeconds,
      stats,
      recentChats: this.chats.slice(-25),
      recentDonations: this.donations.slice(-25),
      goals: [...this.goals],
    };
  }

  public extractHighlights(count: number = 4): HypeHighlight[] {
    const elapsedSeconds = Math.max(30, Math.round((Date.now() - this.startedAt) / 1000));

    // If active session has minimal telemetry, blend with preset stream events
    const effectiveChats =
      this.chats.length > 0 ? this.chats : sampleStreamEvents.chats;
    const effectiveDonations =
      this.donations.length > 0 ? this.donations : sampleStreamEvents.donations;
    const effectiveGoals =
      this.goals.length > 0 ? this.goals : sampleStreamEvents.goals;

    const streamEvents: StreamEvents = {
      streamId: this.streamId,
      title: this.title,
      creator: this.creator,
      vodUrl: this.vodUrl,
      duration: Math.max(elapsedSeconds, sampleStreamEvents.duration || 600),
      chats: effectiveChats,
      donations: effectiveDonations,
      goals: effectiveGoals,
    };

    return detectHypeMoments(streamEvents, count);
  }

  public resetSession(opts?: InitialSessionData) {
    this.streamId = opts?.streamId || `live_stream_${Date.now()}`;
    this.title = opts?.title || "Valorant Ranked Live Grind";
    this.creator = opts?.creator || "casetoo";
    this.vodUrl = opts?.vodUrl || "/video/bg.mp4";
    this.startedAt = Date.now();
    this.chats = [];
    this.donations = [];
    this.goals = opts?.goals ? [...opts.goals] : [
      {
        id: "goal_live_01",
        title: "New 4K Dual PC Streaming Setup",
        target: 150000,
        current: 45000,
        timestamp: 0,
        completed: false,
      },
    ];
  }
}

// Preserve singleton across Next.js HMR reloads
const globalForSession = globalThis as unknown as {
  __liveStreamSessionInstance?: LiveStreamSession;
};

export const liveStreamSession =
  globalForSession.__liveStreamSessionInstance ?? new LiveStreamSession();

if (process.env.NODE_ENV !== "production") {
  globalForSession.__liveStreamSessionInstance = liveStreamSession;
}
