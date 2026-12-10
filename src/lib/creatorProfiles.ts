import type { CreatorProfile } from "@/types";
import type { SocialPlatform } from "@/lib/socialPublisher";

export interface StudioConnectedAccount {
  accountIdentifier: string;
  channelId?: string;
  channelTitle?: string;
  studioUrl?: string;
}

export type StudioPlatformKey = SocialPlatform | "twitch" | "kick" | "obs" | "discord";

export interface StudioCreatorProfile extends CreatorProfile {
  handle: string;
  email: string;
  bannerUrl: string;
  category: string;
  subscribers: string;
  studioToken: string;
  defaultConnections: Partial<Record<StudioPlatformKey, StudioConnectedAccount>>;
}

export const STUDIO_CREATOR_PROFILES: Record<string, StudioCreatorProfile> = {
  aarav: {
    id: "creator-aarav",
    slug: "aarav",
    displayName: "Aarav Verma",
    handle: "@aaravlive",
    email: "aarav@streamly.live",
    avatarUrl: "/images/avatars/rohan.jpg",
    bannerUrl: "/images/creators/casetoo-banner.jpg",
    bio: "Daily ranked FPS livestreams, live Q&A sessions, and vertical highlight reels.",
    platform: "YOUTUBE",
    upiId: "aarav@okhdfcbank",
    plan: "pro",
    verified: true,
    overlayToken: "strm_live_aarav",
    studioToken: "streamly_studio_aarav_verified",
    category: "Gaming & Live Entertainment",
    subscribers: "485K",
    goal: {
      title: "Dual-PC 4K60 Capture Rig",
      currentINR: 0,
      targetINR: 150000,
      active: true,
    },
    defaultConnections: {
      youtube: {
        accountIdentifier: "@aaravlive",
        channelId: "UCaaravLiveStudio",
        channelTitle: "Aarav Verma Live",
        studioUrl: "https://studio.youtube.com/channel/live",
      },
      instagram: {
        accountIdentifier: "@aarav.live",
        studioUrl: "https://business.facebook.com/creatorstudio",
      },
      twitch: {
        accountIdentifier: "twitch.tv/aaravlive",
        studioUrl: "https://dashboard.twitch.tv/u/aaravlive/stream-manager",
      },
      kick: {
        accountIdentifier: "kick.com/aaravlive",
        studioUrl: "https://kick.com/dashboard/stream",
      },
      tiktok: {
        accountIdentifier: "@aaravlive",
      },
      bluesky: {
        accountIdentifier: "@aaravlive.bsky.social",
      },
      obs: {
        accountIdentifier: "ws://127.0.0.1:4455 (SSE Active)",
      },
    },
  },
  casetoo: {
    id: "creator-casetoo",
    slug: "casetoo",
    displayName: "Casetoo",
    handle: "@casetoo",
    email: "casetoo@streamly.live",
    avatarUrl: "/images/creators/casetoo.jpg",
    bannerUrl: "/images/creators/casetoo-banner.jpg",
    bio: "High-octane BGMI, GTA V, and community livestreams.",
    platform: "YOUTUBE",
    upiId: "casetoo@okhdfcbank",
    plan: "pro",
    verified: true,
    overlayToken: "strm_live_casetoo",
    studioToken: "streamly_studio_casetoo_verified",
    category: "Gaming & Esports",
    subscribers: "1.4M",
    goal: {
      title: "New 4K Dual PC Streaming Setup",
      currentINR: 0,
      targetINR: 150000,
      active: true,
    },
    defaultConnections: {},
  },
  dynamogaming: {
    id: "creator-dynamogaming",
    slug: "dynamogaming",
    displayName: "Dynamo Gaming",
    handle: "@dynamogaming",
    email: "dynamo@streamly.live",
    avatarUrl: "/images/creators/casetoo.jpg",
    bannerUrl: "/images/creators/casetoo-banner.jpg",
    bio: "Competitive BGMI and PC livestreams.",
    platform: "YOUTUBE",
    upiId: "dynamo@icici",
    plan: "pro",
    verified: true,
    overlayToken: "strm_live_dynamo",
    studioToken: "streamly_studio_dynamo_verified",
    category: "BGMI / PC Gaming",
    subscribers: "10.1M",
    goal: {
      title: "Community Education Fund",
      currentINR: 0,
      targetINR: 200000,
      active: true,
    },
    defaultConnections: {},
  },
  shubham: {
    id: "creator-shubham",
    slug: "shubham",
    displayName: "Shubham Varma",
    handle: "@shubhamvarma",
    email: "shubham@streamly.live",
    avatarUrl: "/brand/streamly-icon.png",
    bannerUrl: "/images/creators/casetoo-banner.jpg",
    bio: "Live engineering, creator tooling, and interactive Q&A streams.",
    platform: "YOUTUBE",
    upiId: "shubhamvarma@okhdfcbank",
    plan: "pro",
    verified: true,
    overlayToken: "strm_live_shubham",
    studioToken: "streamly_studio_shubham_verified",
    category: "Creator & Dev Streams",
    subscribers: "500K",
    goal: {
      title: "Pro Audio Setup",
      currentINR: 0,
      targetINR: 100000,
      active: true,
    },
    defaultConnections: {},
  },
};

export const DEFAULT_STUDIO_CREATOR: StudioCreatorProfile = STUDIO_CREATOR_PROFILES.aarav;

export function getStudioProfileBySlug(slug?: string | null): StudioCreatorProfile | undefined {
  if (!slug) return undefined;
  return STUDIO_CREATOR_PROFILES[slug.trim().toLowerCase()];
}

export function getStudioProfileByToken(token?: string | null): StudioCreatorProfile | undefined {
  if (!token) return undefined;
  const trimmed = token.trim();
  return Object.values(STUDIO_CREATOR_PROFILES).find((p) => p.studioToken === trimmed);
}

export function listSelectableStudioProfiles(): StudioCreatorProfile[] {
  return [STUDIO_CREATOR_PROFILES.aarav, STUDIO_CREATOR_PROFILES.casetoo];
}
