/**
 * Streamly OAuth Broadcast Channel Bridge
 *
 * Implements a cross-window BroadcastChannel bridge for OAuth popups
 * so creators can connect YouTube, Instagram, TikTok, and Bluesky accounts
 * without full-page reloads.
 */

export interface OAuthMessage {
  type: "STREAMLY_OAUTH_SUCCESS" | "STREAMLY_OAUTH_ERROR";
  platform: "instagram" | "youtube" | "tiktok" | "bluesky";
  accountId?: string;
  accountName?: string;
  error?: string;
}

const CHANNEL_NAME = "streamly_oauth_bridge";

export function listenForOAuthSuccess(
  callback: (msg: OAuthMessage) => void
): () => void {
  if (typeof window === "undefined" || !("BroadcastChannel" in window)) {
    return () => {};
  }

  const channel = new BroadcastChannel(CHANNEL_NAME);

  const handler = (event: MessageEvent<OAuthMessage>) => {
    if (event.data && (event.data.type === "STREAMLY_OAUTH_SUCCESS" || event.data.type === "STREAMLY_OAUTH_ERROR")) {
      callback(event.data);
    }
  };

  channel.addEventListener("message", handler);

  return () => {
    channel.removeEventListener("message", handler);
    channel.close();
  };
}

export function broadcastOAuthResult(msg: OAuthMessage): void {
  if (typeof window === "undefined" || !("BroadcastChannel" in window)) {
    return;
  }

  const channel = new BroadcastChannel(CHANNEL_NAME);
  channel.postMessage(msg);
  channel.close();
}
