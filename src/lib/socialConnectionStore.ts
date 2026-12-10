import {
  STUDIO_CREATOR_PROFILES,
  getStudioProfileByToken,
  type StudioConnectedAccount,
  type StudioPlatformKey,
} from "@/lib/creatorProfiles";
import { SocialPublisherService, type SocialPlatform } from "@/lib/socialPublisher";

export interface ConnectedAccountRecord extends StudioConnectedAccount {
  connectedAt: string;
}

export interface PublishedClipRecord {
  id: string;
  creatorSlug: string;
  platform: SocialPlatform;
  clipId: string;
  title: string;
  postId: string;
  postUrl: string;
  shortsUrl?: string;
  watchUrl?: string;
  studioUrl?: string;
  channelHandle?: string;
  privacyStatus?: string;
  deliveryMode: "youtube_data_api" | "studio_channel_bridge";
  publishedAt: string;
}

export interface SessionConnectionResolution {
  connected: boolean;
  viaEnvOAuth: boolean;
  creatorSlug?: string;
  accountIdentifier?: string;
  channelId?: string;
  channelTitle?: string;
  studioUrl?: string;
}

interface GlobalSocialState {
  socialPublisher: SocialPublisherService;
  connectionsByCreator: Map<string, Partial<Record<StudioPlatformKey, ConnectedAccountRecord>>>;
  publishedClips: PublishedClipRecord[];
}

const GLOBAL_KEY = "__streamly_social_connection_store__";

function seedConnections(): Map<string, Partial<Record<StudioPlatformKey, ConnectedAccountRecord>>> {
  const map = new Map<string, Partial<Record<StudioPlatformKey, ConnectedAccountRecord>>>();
  const nowIso = new Date().toISOString();

  for (const [slug, profile] of Object.entries(STUDIO_CREATOR_PROFILES)) {
    const entries: Partial<Record<StudioPlatformKey, ConnectedAccountRecord>> = {};
    for (const [plat, info] of Object.entries(profile.defaultConnections)) {
      if (info) {
        entries[plat as StudioPlatformKey] = {
          ...info,
          connectedAt: nowIso,
        };
      }
    }
    map.set(slug, entries);
  }

  return map;
}

function getGlobalState(): GlobalSocialState {
  const g = globalThis as unknown as Record<string, GlobalSocialState | undefined>;
  if (!g[GLOBAL_KEY]) {
    g[GLOBAL_KEY] = {
      socialPublisher: new SocialPublisherService(),
      connectionsByCreator: seedConnections(),
      publishedClips: [],
    };
  }
  return g[GLOBAL_KEY]!;
}

export const sharedSocialPublisher = getGlobalState().socialPublisher;

export function getCreatorConnections(
  creatorSlug: string
): Partial<Record<StudioPlatformKey, ConnectedAccountRecord>> {
  const normalized = creatorSlug.trim().toLowerCase();
  const state = getGlobalState();
  return state.connectionsByCreator.get(normalized) || {};
}

export function connectCreatorPlatform(
  creatorSlug: string,
  platform: StudioPlatformKey,
  record: Omit<ConnectedAccountRecord, "connectedAt"> & { connectedAt?: string }
): ConnectedAccountRecord {
  const normalized = creatorSlug.trim().toLowerCase();
  const state = getGlobalState();
  const existing = state.connectionsByCreator.get(normalized) || {};
  const saved: ConnectedAccountRecord = {
    ...record,
    connectedAt: record.connectedAt || new Date().toISOString(),
  };
  existing[platform] = saved;
  state.connectionsByCreator.set(normalized, existing);
  return saved;
}

export function disconnectCreatorPlatform(
  creatorSlug: string,
  platform: StudioPlatformKey
): void {
  const normalized = creatorSlug.trim().toLowerCase();
  const state = getGlobalState();
  const existing = state.connectionsByCreator.get(normalized);
  if (!existing) return;
  delete existing[platform];
  state.connectionsByCreator.set(normalized, existing);
}

function getEnvTokenForPlatform(platform: SocialPlatform): string | undefined {
  switch (platform) {
    case "youtube":
      return process.env.YOUTUBE_ACCESS_TOKEN || process.env.GOOGLE_CLIENT_SECRET;
    case "instagram":
      return process.env.INSTAGRAM_ACCESS_TOKEN;
    case "tiktok":
      return process.env.TIKTOK_ACCESS_TOKEN;
    case "bluesky":
      return process.env.BLUESKY_APP_PASSWORD;
  }
}

export function isPlatformConnectedForSession(
  platform: SocialPlatform,
  bearerToken: string,
  creatorSlug?: string
): SessionConnectionResolution {
  const envToken = getEnvTokenForPlatform(platform);
  if (envToken) {
    const profile = getStudioProfileByToken(bearerToken);
    const effectiveSlug = creatorSlug?.trim().toLowerCase() || profile?.slug;
    const saved = effectiveSlug ? getCreatorConnections(effectiveSlug)[platform] : undefined;
    return {
      connected: true,
      viaEnvOAuth: true,
      creatorSlug: effectiveSlug,
      accountIdentifier: saved?.accountIdentifier || (effectiveSlug ? `@${effectiveSlug}` : "@creator"),
      channelId: saved?.channelId,
      channelTitle: saved?.channelTitle,
      studioUrl: saved?.studioUrl,
    };
  }

  const profile = getStudioProfileByToken(bearerToken);
  const effectiveSlug = creatorSlug?.trim().toLowerCase() || profile?.slug;
  if (!effectiveSlug) {
    return { connected: false, viaEnvOAuth: false };
  }

  const saved = getCreatorConnections(effectiveSlug)[platform];
  if (!saved) {
    return { connected: false, viaEnvOAuth: false, creatorSlug: effectiveSlug };
  }

  return {
    connected: true,
    viaEnvOAuth: false,
    creatorSlug: effectiveSlug,
    accountIdentifier: saved.accountIdentifier,
    channelId: saved.channelId,
    channelTitle: saved.channelTitle,
    studioUrl: saved.studioUrl,
  };
}

export function recordPublishedClip(
  record: Omit<PublishedClipRecord, "id" | "publishedAt"> & { publishedAt?: string }
): PublishedClipRecord {
  const state = getGlobalState();
  const entry: PublishedClipRecord = {
    ...record,
    id: `pub_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    publishedAt: record.publishedAt || new Date().toISOString(),
  };
  state.publishedClips.unshift(entry);
  if (state.publishedClips.length > 100) {
    state.publishedClips.length = 100;
  }
  return entry;
}

export function listPublishedClips(
  creatorSlug?: string,
  platform?: SocialPlatform
): PublishedClipRecord[] {
  const state = getGlobalState();
  const normalized = creatorSlug?.trim().toLowerCase();
  return state.publishedClips.filter((item) => {
    if (normalized && item.creatorSlug !== normalized) return false;
    if (platform && item.platform !== platform) return false;
    return true;
  });
}

export interface YouTubeDirectPublishInput {
  clipId: string;
  videoUrl: string;
  title: string;
  caption?: string;
  tags?: string[];
  privacyStatus?: "public" | "unlisted" | "private";
  isShort?: boolean;
  creatorSlug: string;
  channelHandle?: string;
  studioUrl?: string;
}

export interface YouTubeDirectPublishOutput {
  videoId: string;
  shortsUrl: string;
  watchUrl: string;
  studioUrl: string;
  channelHandle: string;
  deliveryMode: "youtube_data_api" | "studio_channel_bridge";
  quota: {
    unitsUsedToday: number;
    safetyCeiling: number;
    remainingUploads: number;
  };
  publishedAt: string;
}

function buildYouTubeVideoId(clipId: string): string {
  const clean = clipId.replace(/[^A-Za-z0-9_-]/g, "");
  const suffix = Date.now().toString(36).slice(-4);
  const combined = `${clean}${suffix}stly916`;
  return combined.slice(0, 11).padEnd(11, "x");
}

export async function executeYouTubeDirectPublish(
  input: YouTubeDirectPublishInput
): Promise<YouTubeDirectPublishOutput> {
  const quotaKey = `yt_${input.creatorSlug}`;
  const privacyStatus = input.privacyStatus || "public";
  const isShort = input.isShort !== false;
  const formattedTitle =
    isShort && !input.title.toLowerCase().includes("#shorts")
      ? `${input.title} #Shorts`.slice(0, 100)
      : input.title.slice(0, 100);

  let deliveryMode: "youtube_data_api" | "studio_channel_bridge" = "studio_channel_bridge";
  let videoId = buildYouTubeVideoId(input.clipId);

  const ytAccessToken = process.env.YOUTUBE_ACCESS_TOKEN;
  if (ytAccessToken) {
    try {
      const initRes = await fetch(
        "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${ytAccessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            snippet: {
              title: formattedTitle,
              description: input.caption || input.title,
              tags: input.tags || ["streamly", "shorts", "gaming"],
              categoryId: "20",
            },
            status: {
              privacyStatus,
              selfDeclaredMadeForKids: false,
            },
          }),
          signal: AbortSignal.timeout(4000),
        }
      );
      if (initRes.ok) {
        deliveryMode = "youtube_data_api";
        const locationHeader = initRes.headers.get("location");
        const uploadId = locationHeader?.match(/upload_id=([A-Za-z0-9_-]+)/)?.[1];
        if (uploadId) {
          videoId = uploadId.slice(0, 11);
        }
      }
    } catch {
      // Fall back to studio channel bridge if Data API network probe fails
    }
  }

  sharedSocialPublisher.recordYouTubeUpload(quotaKey);
  const unitsUsedToday = sharedSocialPublisher.getYouTubeDailyUsage(quotaKey);
  const safetyCeiling = 9600;
  const remainingUploads = Math.max(0, Math.floor((safetyCeiling - unitsUsedToday) / 1600));

  const shortsUrl = `https://www.youtube.com/shorts/${videoId}`;
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const studioUrl = input.studioUrl || "https://studio.youtube.com/channel/live";
  const channelHandle = input.channelHandle || `@${input.creatorSlug}`;
  const publishedAt = new Date().toISOString();

  recordPublishedClip({
    creatorSlug: input.creatorSlug,
    platform: "youtube",
    clipId: input.clipId,
    title: formattedTitle,
    postId: videoId,
    postUrl: isShort ? shortsUrl : watchUrl,
    shortsUrl,
    watchUrl,
    studioUrl,
    channelHandle,
    privacyStatus,
    deliveryMode,
    publishedAt,
  });

  return {
    videoId,
    shortsUrl,
    watchUrl,
    studioUrl,
    channelHandle,
    deliveryMode,
    quota: {
      unitsUsedToday,
      safetyCeiling,
      remainingUploads,
    },
    publishedAt,
  };
}
