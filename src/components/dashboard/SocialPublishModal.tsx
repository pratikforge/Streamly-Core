"use client";

import { useState, useEffect } from "react";
import { SocialPlatform } from "@/lib/socialPublisher";
import { useStreamlyStore } from "@/store";

interface SocialPublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  clip: {
    id: string;
    title: string;
    duration?: number;
    videoUrl?: string;
    videoSrc?: string;
    hypeScore?: number;
    timestampRange?: string;
    autoHookText?: string;
  };
}

type PublishStage = "IDLE" | "PUBLISHING" | "SUCCESS" | "ERROR";

interface ErrorDetails {
  title: string;
  detail: string;
  remediation?: string;
  code?: string;
}

interface PlatformStatusInfo {
  connected: boolean;
  handle?: string | null;
  quotaAvailable?: boolean;
  unitsUsedToday?: number;
  safetyCeiling?: number;
  remainingUploads?: number;
}

export function SocialPublishModal({
  isOpen,
  onClose,
  clip,
}: SocialPublishModalProps) {
  const { currentCreator, studioToken } = useStreamlyStore();
  const creatorSlug = currentCreator?.slug || "aarav";

  const [selectedPlatform, setSelectedPlatform] = useState<SocialPlatform>("youtube");
  const [caption, setCaption] = useState<string>(
    clip.autoHookText
      ? `${clip.autoHookText} - Highlight clip from live stream! #streamly #Shorts`
      : `${clip.title} - Highlight clip from live stream! #streamly #Shorts`
  );
  const [privacyStatus, setPrivacyStatus] = useState<"public" | "unlisted" | "private">("public");
  const [tagsInput, setTagsInput] = useState<string>("streamly, shorts, gaming");
  const [stage, setStage] = useState<PublishStage>("IDLE");
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [errorDetails, setErrorDetails] = useState<ErrorDetails | null>(null);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);
  const [studioUrl, setStudioUrl] = useState<string | null>(null);
  const [channelHandle, setChannelHandle] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [platformStatus, setPlatformStatus] = useState<Record<string, PlatformStatusInfo>>({});

  useEffect(() => {
    if (!isOpen) return;
    let active = true;

    fetch(`/api/social/status?creatorSlug=${encodeURIComponent(creatorSlug)}`, {
      headers: {
        Authorization: `Bearer ${studioToken}`,
      },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.platforms) {
          setPlatformStatus(data.platforms);
        }
      })
      .catch(() => {
        // Ignore transient status fetch failure
      });

    return () => {
      active = false;
    };
  }, [isOpen, creatorSlug, studioToken]);

  if (!isOpen) return null;

  const activePlatformInfo = platformStatus[selectedPlatform];
  const ytRemainingUnits =
    platformStatus.youtube?.safetyCeiling !== undefined &&
    platformStatus.youtube?.unitsUsedToday !== undefined
      ? Math.max(0, platformStatus.youtube.safetyCeiling - platformStatus.youtube.unitsUsedToday)
      : 9600;

  const handleStartPublish = async () => {
    setStage("PUBLISHING");
    setStatusMessage(`Publishing clip to ${selectedPlatform.toUpperCase()}...`);
    setErrorDetails(null);

    const parsedTags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 15);

    try {
      const res = await fetch("/api/social/publish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${studioToken}`,
        },
        body: JSON.stringify({
          clipId: clip.id,
          videoUrl: clip.videoSrc || clip.videoUrl || `/clips/${clip.id}.mp4`,
          title: clip.title,
          caption,
          platforms: [selectedPlatform],
          creatorSlug,
          ...(selectedPlatform === "youtube"
            ? { privacyStatus, tags: parsedTags }
            : {}),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStage("ERROR");
        setErrorDetails({
          title: data.title || "Publishing Failed",
          detail: data.detail || data.error || `Publishing request rejected with HTTP ${res.status}`,
          remediation: data.remediation || "Check your social account connection and developer API credentials.",
          code: data.code,
        });
        setStatusMessage(data.detail || data.error || `Publishing failed with status ${res.status}`);
        return;
      }

      const platformResult = data.results?.find((r: any) => r.platform === selectedPlatform);

      if (platformResult && platformResult.status === "SUCCESS") {
        setPublishedUrl(platformResult.postUrl);
        setStudioUrl(platformResult.studioUrl || null);
        setChannelHandle(platformResult.channelHandle || null);
        setStage("SUCCESS");
        setStatusMessage(`Successfully published to ${selectedPlatform.toUpperCase()}!`);
      } else if (platformResult && platformResult.status === "QUOTA_EXCEEDED") {
        setStage("ERROR");
        setErrorDetails({
          title: "Platform Quota Exceeded",
          detail: platformResult.error || "Platform daily quota limit reached.",
          remediation: "Wait for the daily quota reset or export manually via Clip Studio.",
        });
        setStatusMessage(platformResult.error || "Platform daily quota limit reached.");
      } else {
        setStage("ERROR");
        setErrorDetails({
          title: "Publishing Rejected",
          detail: platformResult?.error || data.error || "Social platform rejected the upload request.",
        });
        setStatusMessage(platformResult?.error || data.error || "Publishing encountered an error.");
      }
    } catch (err: any) {
      setStage("ERROR");
      setErrorDetails({
        title: "Network Connection Error",
        detail: err?.message || "Failed to communicate with publishing API.",
        remediation: "Verify your server connection and retry.",
      });
      setStatusMessage(err?.message || "Network error while connecting to publishing API.");
    }
  };

  const handleCopyLink = () => {
    if (!publishedUrl) return;
    navigator.clipboard.writeText(publishedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setStage("IDLE");
    setStatusMessage("");
    setErrorDetails(null);
    setPublishedUrl(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="w-[calc(100vw-24px)] sm:w-[460px] max-w-[480px] rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 space-y-5 shadow-lg relative text-zinc-900 dark:text-zinc-100">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-900 dark:text-zinc-100" aria-hidden="true">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            <h3 className="text-sm font-semibold tracking-tight">
              Publish Clip to Social
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        {/* Clip Summary Pill */}
        <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 flex items-center justify-between text-xs">
          <div className="space-y-0.5 truncate max-w-[280px]">
            <div className="font-semibold truncate">{clip.title}</div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
              {clip.timestampRange || "00:00 - 00:30"} • {clip.duration ? `${clip.duration}s` : "30s"}
            </div>
          </div>
          <span className="px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-zinc-200 dark:bg-zinc-700 text-zinc-800 dark:text-zinc-200 shrink-0">
            Hype: {clip.hypeScore ?? 92}
          </span>
        </div>

        {/* Content Body */}
        {stage === "IDLE" ? (
          <div className="space-y-4 text-xs">
            {/* Destination Platform Dropdown */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="destination-platform-select" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Destination Platform
                </label>
                {activePlatformInfo?.connected && (
                  <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                    Connected: {activePlatformInfo.handle || `@${creatorSlug}`}
                  </span>
                )}
              </div>
              <select
                id="destination-platform-select"
                value={selectedPlatform}
                onChange={(e) => setSelectedPlatform(e.target.value as SocialPlatform)}
                className="w-full h-9 px-3 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-900 dark:text-zinc-100 shadow-xs focus:outline-hidden focus:border-zinc-500 cursor-pointer"
              >
                <option value="youtube">YouTube Shorts</option>
                <option value="instagram">Instagram Reels</option>
                <option value="tiktok">TikTok Video</option>
                <option value="bluesky">Bluesky Video</option>
              </select>
            </div>

            {selectedPlatform === "youtube" && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="yt-visibility-select" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Visibility
                  </label>
                  <select
                    id="yt-visibility-select"
                    value={privacyStatus}
                    onChange={(e) =>
                      setPrivacyStatus(e.target.value as "public" | "unlisted" | "private")
                    }
                    className="w-full h-9 px-2.5 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-100 cursor-pointer"
                  >
                    <option value="public">Public</option>
                    <option value="unlisted">Unlisted</option>
                    <option value="private">Private</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="yt-tags-input" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Tags
                  </label>
                  <input
                    id="yt-tags-input"
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-100"
                    placeholder="streamly, shorts, gaming"
                  />
                </div>
              </div>
            )}

            {/* Post Caption */}
            <div>
              <label htmlFor="post-caption-textarea" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Post Caption
              </label>
              <textarea
                id="post-caption-textarea"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={3}
                className="w-full p-2.5 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-zinc-500 shadow-xs resize-none"
              />
            </div>

            {selectedPlatform === "youtube" && (
              <div className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                YouTube daily quota: {ytRemainingUnits.toLocaleString()} units remaining (1,600 units/upload)
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <button
                type="button"
                onClick={onClose}
                className="h-8 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleStartPublish}
                className="h-8 px-4 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
                <span>Publish</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-xs py-2">
            {stage === "PUBLISHING" && (
              <div className="flex flex-col items-center justify-center py-6 space-y-3">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin text-zinc-900 dark:text-zinc-100" aria-hidden="true">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
                <p className="text-zinc-600 dark:text-zinc-400 font-medium">{statusMessage}</p>
              </div>
            )}

            {stage === "ERROR" && (
              <div className="space-y-4">
                {/* RFC 7807 Explicit Error Banner with Remediation Link */}
                <div className="p-3.5 rounded-lg bg-white dark:bg-[#18181B] border border-[#DC2626] dark:border-[#EF4444] text-[#DC2626] dark:text-[#EF4444] space-y-2">
                  <div className="flex items-start gap-2">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5 text-[#DC2626] dark:text-[#EF4444]" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    <div>
                      <div className="font-semibold text-xs text-[#DC2626] dark:text-[#EF4444]">
                        {errorDetails?.title || "Publishing Error"}
                      </div>
                      <div className="text-[11px] mt-0.5 leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                        {errorDetails?.detail || statusMessage}
                      </div>
                    </div>
                  </div>

                  {errorDetails?.remediation && (
                    <div className="pt-2 flex items-center justify-between text-[11px]">
                      <span className="text-[#52525B] dark:text-[#A1A1AA] font-medium">
                        {errorDetails.remediation}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="h-8 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 font-medium cursor-pointer"
                  >
                    Try Again
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-8 px-3 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-medium cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}

            {stage === "SUCCESS" && publishedUrl && (
              <div className="space-y-4 pt-1">
                <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    <span>Published Link</span>
                    {channelHandle && <span className="font-mono">{channelHandle}</span>}
                  </div>
                  <div className="flex items-center justify-between gap-2 bg-white dark:bg-zinc-900 p-2 rounded-md">
                    <span className="font-mono text-xs truncate max-w-[280px] text-zinc-700 dark:text-zinc-300">
                      {publishedUrl}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-[11px] font-medium flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#09090B] dark:text-white" aria-hidden="true">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                            <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                          </svg>
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                  {studioUrl && selectedPlatform === "youtube" && (
                    <a
                      href={studioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-8 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 font-medium flex items-center gap-1.5"
                    >
                      <span>YouTube Studio</span>
                    </a>
                  )}
                  <a
                    href={publishedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-8 px-3 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
                  >
                    <span>View Post</span>
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                      <polyline points="15 3 21 3 21 9" />
                      <line x1="10" y1="14" x2="21" y2="3" />
                    </svg>
                  </a>
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-8 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 font-medium cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default SocialPublishModal;
