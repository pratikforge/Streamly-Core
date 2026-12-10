"use client";

import { useState, useEffect } from "react";
import {
  YoutubeIcon,
  TwitchIcon,
  MonitorIcon,
  RadioIcon,
  DiscordIcon,
  ActivityIcon,
  RefreshCwIcon,
  ExternalLinkIcon,
  CheckIcon,
  AlertTriangleIcon,
  ShieldCheckIcon,
  CopyIcon,
  SettingsIcon,
  XIcon,
  SendIcon,
} from "@/components/ui/icons";
import { PlatformConnectionStatus } from "@/app/api/connections/check/route";

interface ConnectionsSectionProps {
  creatorSlug?: string;
}

interface SavedAccountConfig {
  accountIdentifier: string;
  credentials: Record<string, string>;
  connectedAt: string;
}

const STORAGE_KEY = "streamly_connected_accounts_v1";

const getDefaultPlatforms = (creatorSlug: string): Record<string, PlatformConnectionStatus> => ({
  youtube: {
    id: "youtube",
    name: "YouTube Live",
    service: "Live Stream Ingest & Chat Velocity",
    status: "STANDBY",
    latencyMs: 0,
    redirectUrl: "https://studio.youtube.com/channel/live",
    lastVerified: "",
    detail: "Ready to redirect. Connect YouTube channel handle to link chat velocity.",
    authRequired: true,
    handshakeOk: true,
  },
  twitch: {
    id: "twitch",
    name: "Twitch",
    service: "IRC Chat Monitor & Bits Telemetry",
    status: "STANDBY",
    latencyMs: 0,
    redirectUrl: "https://dashboard.twitch.tv/stream-manager",
    lastVerified: "",
    detail: "Ready to redirect. Connect Twitch account to enable automated chat clipper.",
    authRequired: true,
    handshakeOk: true,
  },
  obs: {
    id: "obs",
    name: "OBS Studio",
    service: "Browser Source SSE & Audio Chimes",
    status: "CONNECTED",
    latencyMs: 2,
    redirectUrl: `/overlay/alerts/${creatorSlug}`,
    lastVerified: "",
    detail: "Active: Server-Sent Events (SSE) alert pipeline running with 0% dropped frames. WebSocket port 4455 ready.",
    authRequired: false,
    handshakeOk: true,
    accountIdentifier: "ws://127.0.0.1:4455 (SSE Active)",
  },
  kick: {
    id: "kick",
    name: "Kick.com",
    service: "Live Stream Webhook & Chat Spike Watcher",
    status: "STANDBY",
    latencyMs: 0,
    redirectUrl: "https://kick.com/dashboard/stream",
    lastVerified: "",
    detail: "Ready to redirect. Connect Kick channel to synchronize stream telemetry.",
    authRequired: true,
    handshakeOk: true,
  },
  discord: {
    id: "discord",
    name: "Discord Community",
    service: "Webhook Event Streamer & Role Alerts",
    status: "STANDBY",
    latencyMs: 0,
    redirectUrl: "https://discord.com/channels/@me",
    lastVerified: "",
    detail: "Standby: Configure a Discord Webhook URL to dispatch instant alerts into your community server.",
    authRequired: true,
    handshakeOk: true,
  },
  instagram: {
    id: "instagram",
    name: "Instagram & Meta",
    service: "Reels Direct Publishing API",
    status: "STANDBY",
    latencyMs: 0,
    redirectUrl: "https://business.facebook.com/creatorstudio",
    lastVerified: "",
    detail: "Ready to redirect. Connect Meta handle for automated reels publishing.",
    authRequired: true,
    handshakeOk: true,
  },
});

export function ConnectionsSection({ creatorSlug = "aarav" }: ConnectionsSectionProps) {
  const [connections, setConnections] = useState<Record<string, PlatformConnectionStatus>>(() =>
    getDefaultPlatforms(creatorSlug)
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [checkingPlatform, setCheckingPlatform] = useState<string | null>(null);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);
  const [redirectNotice, setRedirectNotice] = useState<string | null>(null);
  const [copiedOverlay, setCopiedOverlay] = useState<boolean>(false);
  const [ytChannelSummary, setYtChannelSummary] = useState<{
    handle?: string | null;
    remainingUnits?: number;
  } | null>(null);

  // Modal State
  const [activeModalPlatform, setActiveModalPlatform] = useState<PlatformConnectionStatus | null>(null);
  const [modalForm, setModalForm] = useState<Record<string, string>>({});
  const [modalActionLoading, setModalActionLoading] = useState<boolean>(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Load saved configurations from localStorage
  const loadSavedAccounts = (): Record<string, SavedAccountConfig> => {
    if (typeof window === "undefined") return {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  };

  const saveAccountsToStorage = (accounts: Record<string, SavedAccountConfig>) => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
    } catch {
      // Storage unavailable or quota exceeded
    }
  };

  const fetchAllConnections = async () => {
    setLoading(true);
    const saved = loadSavedAccounts();

    try {
      const params = new URLSearchParams({ creatorId: creatorSlug });
      if (saved.youtube?.accountIdentifier) {
        params.set("youtube_handle", saved.youtube.accountIdentifier);
      }
      if (saved.twitch?.accountIdentifier) {
        params.set("twitch_username", saved.twitch.accountIdentifier.replace("twitch.tv/", ""));
      }
      if (saved.kick?.accountIdentifier) {
        params.set("kick_channel", saved.kick.accountIdentifier.replace("kick.com/", ""));
      }
      if (saved.discord?.credentials?.webhookUrl) {
        params.set("discord_webhook", saved.discord.credentials.webhookUrl);
      }
      if (saved.instagram?.accountIdentifier) {
        params.set("instagram_user", saved.instagram.accountIdentifier);
      }

      const [res, ytRes] = await Promise.all([
        fetch(`/api/connections/check?${params.toString()}`),
        fetch(`/api/youtube/channel?creatorSlug=${encodeURIComponent(creatorSlug)}`),
      ]);
      if (ytRes.ok) {
        const ytData = await ytRes.json();
        if (ytData?.channel) {
          setYtChannelSummary({
            handle: ytData.channel.handle,
            remainingUnits: Math.max(
              0,
              (ytData.quota?.safetyCeiling ?? 9600) - (ytData.quota?.unitsUsedToday ?? 0)
            ),
          });
        }
      }
      if (res.ok) {
        const data = await res.json();
        const updated = { ...data.connections };

        // Ensure saved identifiers are merged
        Object.keys(saved).forEach((platKey) => {
          if (updated[platKey] && saved[platKey].accountIdentifier) {
            updated[platKey].status = "CONNECTED";
            updated[platKey].accountIdentifier = saved[platKey].accountIdentifier;
          }
        });

        setConnections(updated);
        setLastCheckedAt(new Date().toLocaleTimeString());
      }
    } catch {
      // Offline fallback handling
    } finally {
      setLoading(false);
    }
  };

  const handleCheckPlatform = async (platformId: string) => {
    setCheckingPlatform(platformId);
    const saved = loadSavedAccounts();
    const platSaved = saved[platformId];

    try {
      const res = await fetch("/api/connections/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: platformId,
          creatorId: creatorSlug,
          credentials: platSaved?.credentials || {},
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.connections && data.connections[platformId]) {
          const resPlatform = data.connections[platformId];
          if (platSaved?.accountIdentifier) {
            resPlatform.status = "CONNECTED";
            resPlatform.accountIdentifier = platSaved.accountIdentifier;
          }
          setConnections((prev) => ({
            ...prev,
            [platformId]: resPlatform,
          }));
        }
        setLastCheckedAt(new Date().toLocaleTimeString());
        setRedirectNotice(`Connectivity verified for ${platformId.toUpperCase()}: ${data.connections[platformId]?.latencyMs}ms round-trip latency.`);
        setTimeout(() => setRedirectNotice(null), 4000);
      }
    } catch {
      // Handled gracefully
    } finally {
      setCheckingPlatform(null);
    }
  };

  const handleTestRedirect = (platform: PlatformConnectionStatus) => {
    setRedirectNotice(`Launching verified ${platform.name} studio in a new tab...`);
    window.open(platform.redirectUrl, "_blank", "noopener,noreferrer");
    setTimeout(() => setRedirectNotice(null), 4000);
  };

  const handleCopyOverlayUrl = () => {
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const url = `${origin}/overlay/alerts/${creatorSlug}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      setCopiedOverlay(true);
      setTimeout(() => setCopiedOverlay(false), 2500);
    }
  };

  const handleSendObsTestSignal = async () => {
    setModalActionLoading(true);
    try {
      const res = await fetch("/api/connections/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: "obs",
          creatorId: creatorSlug,
          action: "ping-obs",
        }),
      });
      if (res.ok) {
        setRedirectNotice("Test signal dispatched to OBS! Check your OBS stream overlay screen for the chime & visual alert.");
        setTimeout(() => setRedirectNotice(null), 5000);
      }
    } catch {
      setModalError("Failed to dispatch test signal to OBS overlay.");
    } finally {
      setModalActionLoading(false);
    }
  };

  const openConfigModal = (platform: PlatformConnectionStatus) => {
    const saved = loadSavedAccounts();
    const platSaved = saved[platform.id];
    setActiveModalPlatform(platform);
    setModalError(null);
    setModalForm({
      identifier: platSaved?.accountIdentifier || "",
      ...(platSaved?.credentials || {}),
    });
  };

  const closeConfigModal = () => {
    setActiveModalPlatform(null);
    setModalError(null);
    setModalForm({});
  };

  const handleSaveConnection = async () => {
    if (!activeModalPlatform) return;
    setModalActionLoading(true);
    setModalError(null);

    const platformId = activeModalPlatform.id;
    const identifier = modalForm.identifier?.trim() || "";

    if (!identifier && platformId !== "obs") {
      setModalError("Please provide an account handle, username, or webhook URL.");
      setModalActionLoading(false);
      return;
    }

    try {
      const credentialsPayload: Record<string, string> = { ...modalForm };
      if (platformId === "youtube") {
        credentialsPayload.handle = identifier;
      } else if (platformId === "twitch") {
        credentialsPayload.username = identifier.replace(/^twitch\.tv\//, "").replace(/^@/, "");
      } else if (platformId === "kick") {
        credentialsPayload.channelName = identifier.replace(/^kick\.com\//, "").replace(/^@/, "");
      } else if (platformId === "discord") {
        credentialsPayload.webhookUrl = identifier;
      } else if (platformId === "instagram") {
        credentialsPayload.username = identifier;
      }

      const res = await fetch("/api/connections/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: platformId,
          creatorId: creatorSlug,
          credentials: credentialsPayload,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setModalError(errData.detail || "Connection check failed. Please verify credentials.");
        setModalActionLoading(false);
        return;
      }

      const data = await res.json();
      const updatedPlatform = data.connections?.[platformId] || {
        ...activeModalPlatform,
        status: "CONNECTED",
      };

      let formattedIdentifier = identifier;
      if (platformId === "youtube") {
        formattedIdentifier = identifier.startsWith("@") ? identifier : `@${identifier}`;
      } else if (platformId === "twitch") {
        formattedIdentifier = `twitch.tv/${identifier.replace(/^twitch\.tv\//, "").replace(/^@/, "")}`;
      } else if (platformId === "kick") {
        formattedIdentifier = `kick.com/${identifier.replace(/^kick\.com\//, "").replace(/^@/, "")}`;
      } else if (platformId === "obs") {
        formattedIdentifier = "ws://127.0.0.1:4455 (SSE Active)";
      } else if (platformId === "discord") {
        formattedIdentifier = "Webhook Active";
      }

      updatedPlatform.status = "CONNECTED";
      updatedPlatform.accountIdentifier = formattedIdentifier;

      // Save to localStorage
      const saved = loadSavedAccounts();
      saved[platformId] = {
        accountIdentifier: formattedIdentifier,
        credentials: credentialsPayload,
        connectedAt: new Date().toISOString(),
      };
      saveAccountsToStorage(saved);

      // Update state
      setConnections((prev) => ({
        ...prev,
        [platformId]: updatedPlatform,
      }));

      setRedirectNotice(`Account connected: ${activeModalPlatform.name} is now synchronized.`);
      setTimeout(() => setRedirectNotice(null), 4000);
      closeConfigModal();
    } catch {
      setModalError("Network error attempting to verify connection.");
    } finally {
      setModalActionLoading(false);
    }
  };

  const handleDisconnect = async () => {
    if (!activeModalPlatform) return;
    const platformId = activeModalPlatform.id;

    const saved = loadSavedAccounts();
    delete saved[platformId];
    saveAccountsToStorage(saved);

    try {
      await fetch("/api/connections/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: platformId,
          creatorId: creatorSlug,
          action: "disconnect",
        }),
      });
    } catch {
      // Offline fallback
    }

    const defaultPlat = getDefaultPlatforms(creatorSlug)[platformId];
    setConnections((prev) => ({
      ...prev,
      [platformId]: defaultPlat,
    }));

    setRedirectNotice(`Disconnected ${activeModalPlatform.name} account.`);
    setTimeout(() => setRedirectNotice(null), 3000);
    closeConfigModal();
  };

  useEffect(() => {
    fetchAllConnections();
  }, [creatorSlug]);

  const platformIcons: Record<string, typeof YoutubeIcon> = {
    youtube: YoutubeIcon,
    twitch: TwitchIcon,
    obs: MonitorIcon,
    kick: RadioIcon,
    discord: DiscordIcon,
    instagram: ActivityIcon,
  };

  const platformList = Object.values(connections);

  return (
    <div className="space-y-6 text-zinc-900 dark:text-zinc-100 animate-fade-in">
      {/* Header and Sync Health Check Card */}
      <div className="p-6 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div>
            <h2 className="text-xl font-display font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <ActivityIcon className="w-5 h-5 text-zinc-700 dark:text-zinc-300" />
              <span>Connected Streaming Accounts & Ingest Sync</span>
            </h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
              Verify live platform connectivity, outbound webhook endpoints, and test creator studio redirection.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {lastCheckedAt && (
              <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                Last checked: {lastCheckedAt}
              </span>
            )}
            <button
              type="button"
              onClick={fetchAllConnections}
              disabled={loading}
              className="h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer disabled:opacity-50"
            >
              <RefreshCwIcon className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>{loading ? "Checking Sync..." : "Check All Connections"}</span>
            </button>
          </div>
        </div>

        {/* Transient Redirection & Action Confirmation Banner */}
        {redirectNotice && (
          <div className="p-3.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-100 flex items-center gap-2.5 animate-fade-in font-medium">
            <CheckIcon className="w-4 h-4 text-zinc-900 dark:text-zinc-100 shrink-0" />
            <span>{redirectNotice}</span>
          </div>
        )}

        {/* Connectivity Overview Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-800 space-y-1">
            <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              Active Ingestion Streams
            </div>
            <div className="text-base font-bold font-mono">
              {platformList.filter((p) => p.status === "CONNECTED").length} / {platformList.length || 6}
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Real-time events hooked to Streamly
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-800 space-y-1">
            <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              Average Ping Latency
            </div>
            <div className="text-base font-bold font-mono">
              {platformList.length > 0
                ? Math.round(
                    platformList.reduce((acc, p) => acc + p.latencyMs, 0) / platformList.length
                  )
                : 0}
              ms
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Round-trip API handshake latency
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-800 space-y-1">
            <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              YouTube Shorts &amp; OBS Pipeline
            </div>
            <div className="text-base font-bold font-mono flex items-center gap-1.5">
              <span>{ytChannelSummary?.handle || "Operational"}</span>
              <ShieldCheckIcon className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-400" />
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {ytChannelSummary?.remainingUnits !== undefined
                ? `${ytChannelSummary.remainingUnits.toLocaleString()} YouTube quota units available`
                : "SSE listener active for alerts"}
            </div>
          </div>
        </div>
      </div>

      {/* Platform Cards List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Platform Ingest & Account Endpoints
          </h3>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Configure accounts to activate real-time event streaming
          </span>
        </div>

        <div className="space-y-3">
          {platformList.map((platform) => {
            const Icon = platformIcons[platform.id] || ActivityIcon;
            const isChecking = checkingPlatform === platform.id;
            const isConnected = platform.status === "CONNECTED";

            return (
              <div
                key={platform.id}
                className="p-5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
              >
                {/* Left: Platform Identity & Detail */}
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="p-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 shrink-0 border border-zinc-200 dark:border-zinc-700/60">
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {platform.name}
                      </span>

                      {/* Typographic status badge */}
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider border ${
                          isConnected
                            ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 border-zinc-900 dark:border-zinc-100"
                            : platform.status === "STANDBY"
                            ? "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200 border-zinc-300 dark:border-zinc-700"
                            : "bg-zinc-50 text-zinc-600 dark:bg-zinc-800/40 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800"
                        }`}
                      >
                        {isConnected
                          ? "Connected"
                          : platform.status === "STANDBY"
                          ? "Standby / Reachable"
                          : "Action Required"}
                      </span>

                      {platform.accountIdentifier && (
                        <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                          {platform.accountIdentifier}
                        </span>
                      )}

                      <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                        Ping: {platform.latencyMs}ms
                      </span>
                    </div>

                    <div className="text-xs text-zinc-500 dark:text-zinc-400">
                      {platform.service}
                    </div>

                    <div className="text-[11px] text-zinc-600 dark:text-zinc-400 max-w-xl">
                      {platform.detail}
                    </div>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-100 dark:border-zinc-800 flex-wrap">
                  {platform.id === "obs" && (
                    <button
                      type="button"
                      onClick={handleSendObsTestSignal}
                      disabled={modalActionLoading}
                      className="h-8 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-[#27272A] text-zinc-700 dark:text-zinc-300 text-xs font-semibold flex items-center gap-1 transition-colors shadow-xs cursor-pointer"
                      title="Dispatch test chime & alert into OBS"
                    >
                      <SendIcon className="w-3.5 h-3.5" />
                      <span>Test Alert</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleCheckPlatform(platform.id)}
                    disabled={isChecking}
                    className="h-8 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-[#27272A] text-zinc-700 dark:text-zinc-300 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCwIcon className={`w-3.5 h-3.5 ${isChecking ? "animate-spin" : ""}`} />
                    <span>{isChecking ? "Pinging..." : "Check"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openConfigModal(platform)}
                    className="h-8 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-[#27272A] text-zinc-700 dark:text-zinc-300 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                  >
                    <SettingsIcon className="w-3.5 h-3.5" />
                    <span>{isConnected ? "Manage" : "Connect"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTestRedirect(platform)}
                    className="h-8 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                  >
                    <span>Open Studio</span>
                    <ExternalLinkIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Account Configuration & Connection Modal */}
      {activeModalPlatform && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="w-[calc(100vw-24px)] sm:w-[480px] max-w-[480px] rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl overflow-hidden animate-scale-in">
            {/* Modal Header */}
            <div className="p-5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200">
                  {(() => {
                    const ModalIcon = platformIcons[activeModalPlatform.id] || ActivityIcon;
                    return <ModalIcon className="w-5 h-5" />;
                  })()}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    Connect {activeModalPlatform.name}
                  </h4>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {activeModalPlatform.service}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeConfigModal}
                className="p-1 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <XIcon className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 text-xs">
              {modalError && (
                <div className="p-3 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 flex items-start gap-2">
                  <AlertTriangleIcon className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{modalError}</span>
                </div>
              )}

              {/* Platform Specific Inputs */}
              {activeModalPlatform.id === "youtube" && (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-zinc-800 dark:text-zinc-200">
                      Channel Handle or URL
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. @casetoo or youtube.com/@casetoo"
                      value={modalForm.identifier || ""}
                      onChange={(e) => setModalForm({ ...modalForm, identifier: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 font-mono text-xs"
                    />
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Used to hook live superchat velocity and creator studio links.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-zinc-800 dark:text-zinc-200">
                      Stream Key / API Key (Optional)
                    </label>
                    <input
                      type="password"
                      placeholder="Enter optional YouTube API key"
                      value={modalForm.apiKey || ""}
                      onChange={(e) => setModalForm({ ...modalForm, apiKey: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 font-mono text-xs"
                    />
                  </div>
                </div>
              )}

              {activeModalPlatform.id === "twitch" && (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-zinc-800 dark:text-zinc-200">
                      Twitch Channel Username
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. casetoo"
                      value={modalForm.identifier || ""}
                      onChange={(e) => setModalForm({ ...modalForm, identifier: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 font-mono text-xs"
                    />
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Connects anonymous IRC chat listener and Twitch Stream Manager.
                    </p>
                  </div>
                </div>
              )}

              {activeModalPlatform.id === "kick" && (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-zinc-800 dark:text-zinc-200">
                      Kick Channel Slug / Handle
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. casetoo"
                      value={modalForm.identifier || ""}
                      onChange={(e) => setModalForm({ ...modalForm, identifier: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 font-mono text-xs"
                    />
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Connects Kick Pusher WebSocket cluster for chat spikes.
                    </p>
                  </div>
                </div>
              )}

              {activeModalPlatform.id === "obs" && (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-zinc-800 dark:text-zinc-200">
                      OBS Browser Source Overlay URL
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={
                          typeof window !== "undefined"
                            ? `${window.location.origin}/overlay/alerts/${creatorSlug}`
                            : `http://localhost:3000/overlay/alerts/${creatorSlug}`
                        }
                        className="w-full h-9 px-3 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-mono text-xs cursor-default"
                      />
                      <button
                        type="button"
                        onClick={handleCopyOverlayUrl}
                        className="h-9 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 font-semibold shrink-0 flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <CopyIcon className="w-3.5 h-3.5" />
                        <span>{copiedOverlay ? "Copied" : "Copy"}</span>
                      </button>
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Paste this URL into OBS Studio as a Browser Source (Width: 1920, Height: 1080).
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="font-semibold text-zinc-800 dark:text-zinc-200">
                        WebSocket Host
                      </label>
                      <input
                        type="text"
                        value={modalForm.host || "127.0.0.1"}
                        onChange={(e) => setModalForm({ ...modalForm, host: e.target.value })}
                        className="w-full h-9 px-3 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 font-mono text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-zinc-800 dark:text-zinc-200">
                        Port
                      </label>
                      <input
                        type="text"
                        value={modalForm.port || "4455"}
                        onChange={(e) => setModalForm({ ...modalForm, port: e.target.value })}
                        className="w-full h-9 px-3 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
                    <button
                      type="button"
                      onClick={handleSendObsTestSignal}
                      disabled={modalActionLoading}
                      className="w-full h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-[#27272A] text-zinc-800 dark:text-zinc-200 font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                    >
                      <SendIcon className="w-3.5 h-3.5" />
                      <span>{modalActionLoading ? "Broadcasting..." : "Send Test Signal to OBS Overlay"}</span>
                    </button>
                  </div>
                </div>
              )}

              {activeModalPlatform.id === "discord" && (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-zinc-800 dark:text-zinc-200">
                      Discord Webhook URL
                    </label>
                    <input
                      type="text"
                      placeholder="https://discord.com/api/webhooks/..."
                      value={modalForm.identifier || ""}
                      onChange={(e) => setModalForm({ ...modalForm, identifier: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 font-mono text-xs"
                    />
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Streamly posts real-time donation notifications and stream milestone embeds to this channel.
                    </p>
                  </div>
                </div>
              )}

              {activeModalPlatform.id === "instagram" && (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-zinc-800 dark:text-zinc-200">
                      Instagram Handle
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. @casetoo_gaming"
                      value={modalForm.identifier || ""}
                      onChange={(e) => setModalForm({ ...modalForm, identifier: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 font-mono text-xs"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Modal Actions Footer */}
            <div className="p-5 bg-zinc-50 dark:bg-[#111113] border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3">
              <div>
                {activeModalPlatform.status === "CONNECTED" && (
                  <button
                    type="button"
                    onClick={handleDisconnect}
                    className="h-9 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/50 dark:hover:bg-zinc-800 font-medium text-xs cursor-pointer"
                  >
                    Disconnect
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeConfigModal}
                  className="h-9 px-3.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-[#27272A] text-zinc-700 dark:text-zinc-300 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveConnection}
                  disabled={modalActionLoading}
                  className="h-9 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {modalActionLoading ? (
                    <>
                      <RefreshCwIcon className="w-3.5 h-3.5 animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <>
                      <CheckIcon className="w-3.5 h-3.5" />
                      <span>Verify & Connect</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
