"use client";

import { useState } from "react";
import Link from "next/link";
import {
  VolumeIcon,
  BellIcon,
  CopyIcon,
  CheckIcon,
  ExternalLinkIcon,
  PlayIcon,
  SlidersIcon,
} from "@/components/ui/icons";
import { useStreamlyStore } from "@/store";
import { formatINR } from "@/lib/utils";

export interface AlertsSectionProps {
  creatorSlug?: string;
  onNotify?: (msg: string) => void;
}

export function AlertsSection({
  creatorSlug = "casetoo",
  onNotify,
}: AlertsSectionProps) {
  const { triggerDemoAlert } = useStreamlyStore();

  const [minAlertAmount, setMinAlertAmount] = useState<number>(50);
  const [soundVolume, setSoundVolume] = useState<number>(80);
  const [ttsEnabled, setTtsEnabled] = useState<boolean>(true);
  const [alertDuration, setAlertDuration] = useState<number>(6);
  const [copied, setCopied] = useState<boolean>(false);
  const [isBroadcasting, setIsBroadcasting] = useState<boolean>(false);
  const [savedSettings, setSavedSettings] = useState<boolean>(false);

  // Live in-page preview test state
  const [previewActive, setPreviewActive] = useState<boolean>(false);
  const [testTipperName, setTestTipperName] = useState<string>("Community Supporter");
  const [testAmount, setTestAmount] = useState<number>(100);
  const [testMessage, setTestMessage] = useState<string>("Testing OBS audio and overlay integration");

  const baseUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://streamly-amber.vercel.app";
  const overlayUrl = `${baseUrl}/overlay/alerts/${creatorSlug}`;

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(overlayUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    if (onNotify) onNotify("OBS Alert Box URL copied to clipboard");
  };

  const handleTriggerBroadcast = async () => {
    setIsBroadcasting(true);
    setPreviewActive(true);

    try {
      await fetch("/api/alerts/trigger-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorId: creatorSlug,
          tipperName: testTipperName,
          amount: testAmount,
          message: testMessage,
        }),
      });

      // Also trigger client store for local preview
      triggerDemoAlert({
        tipperName: testTipperName,
        amount: testAmount,
        message: testMessage,
      });

      if (onNotify) onNotify("Broadcast test alert dispatched to OBS");
    } catch {
      // Handled gracefully
    } finally {
      setIsBroadcasting(false);
      setTimeout(() => setPreviewActive(false), alertDuration * 1000);
    }
  };

  const handlePlayChimeTest = () => {
    try {
      const audio = new Audio("/sounds/alert-chime.mp3");
      audio.volume = Math.max(0, Math.min(1, soundVolume / 100));
      audio.play().catch(() => {});
      if (onNotify) onNotify("Playing audio chime test");
    } catch {
      // Audio might fail in autoplay-restricted context
    }
  };

  const handleSavePreferences = () => {
    setSavedSettings(true);
    setTimeout(() => setSavedSettings(false), 2500);
    if (onNotify) onNotify("Alert box preferences saved");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h2 className="text-lg font-display font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <BellIcon className="w-5 h-5 text-indigo-600 dark:text-zinc-300" />
            <span>OBS Alert Box & Chime Manager</span>
          </h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
            Configure live tip animations, Hinglish audio synthesis, volume levels, and trigger test broadcasts to OBS.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTriggerBroadcast}
            disabled={isBroadcasting}
            className="h-8 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
          >
            <PlayIcon className="w-3.5 h-3.5" />
            <span>{isBroadcasting ? "Broadcasting..." : "Trigger Test Alert"}</span>
          </button>
        </div>
      </div>

      {/* Grid: Settings & Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Configuration Form */}
        <div className="lg:col-span-7 space-y-4">
          {/* OBS Browser Source URL Card */}
          <div className="p-5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                OBS Browser Source URL
              </span>
              <span className="text-xs font-mono font-bold text-indigo-700 dark:text-zinc-300 bg-indigo-50 dark:bg-zinc-800 px-2 py-0.5 rounded border border-indigo-200 dark:border-zinc-700">
                800 x 600
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 flex items-center justify-between gap-2">
              <span className="text-xs font-mono text-zinc-600 dark:text-zinc-300 truncate">
                {overlayUrl}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="p-1.5 rounded-md bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 shadow-xs cursor-pointer"
                  title="Copy overlay URL"
                >
                  {copied ? <CheckIcon className="w-3.5 h-3.5 text-emerald-600" /> : <CopyIcon className="w-3.5 h-3.5" />}
                </button>
                <Link
                  href={overlayUrl}
                  target="_blank"
                  className="p-1.5 rounded-md bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 shadow-xs"
                  title="Open live preview in new tab"
                >
                  <ExternalLinkIcon className="w-3.5 h-3.5 text-zinc-500" />
                </Link>
              </div>
            </div>
          </div>

          {/* Alert Controls Card */}
          <div className="p-5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <SlidersIcon className="w-4 h-4 text-indigo-600 dark:text-zinc-300" />
              <span>Thresholds & Chime Settings</span>
            </h3>

            {/* Minimum Tip Amount */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                <span>Minimum Tip Amount to Trigger OBS Alert</span>
                <span className="font-mono text-indigo-600 dark:text-zinc-300">
                  {formatINR(minAlertAmount)}
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="500"
                step="10"
                value={minAlertAmount}
                onChange={(e) => setMinAlertAmount(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            {/* Sound Volume Slider & Chime Test */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                <span className="flex items-center gap-1.5">
                  <VolumeIcon className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Audio Chime Volume</span>
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-zinc-900 dark:text-zinc-100">{soundVolume}%</span>
                  <button
                    type="button"
                    onClick={handlePlayChimeTest}
                    className="text-[11px] font-semibold text-indigo-600 dark:text-zinc-300 hover:underline cursor-pointer"
                  >
                    Play Chime
                  </button>
                </div>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={soundVolume}
                onChange={(e) => setSoundVolume(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            {/* Alert Display Duration */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                <span>Alert Display Duration</span>
                <span className="font-mono text-zinc-900 dark:text-zinc-100">{alertDuration} seconds</span>
              </div>
              <input
                type="range"
                min="3"
                max="15"
                step="1"
                value={alertDuration}
                onChange={(e) => setAlertDuration(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            {/* Hinglish TTS Toggle */}
            <div className="flex items-center justify-between p-3.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                  Hinglish Text-To-Speech (TTS)
                </div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Reads donor name and message out loud through stream audio
                </div>
              </div>
              <input
                type="checkbox"
                checked={ttsEnabled}
                onChange={(e) => setTtsEnabled(e.target.checked)}
                className="rounded border-zinc-300 dark:border-zinc-600 text-indigo-600 focus:ring-0 w-4 h-4 cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={handleSavePreferences}
              className="w-full h-9 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold transition-colors shadow-xs cursor-pointer"
            >
              {savedSettings ? "Alert Preferences Saved!" : "Save Alert Preferences"}
            </button>
          </div>
        </div>

        {/* Right: Live OBS Canvas Preview */}
        <div className="lg:col-span-5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Live OBS Overlay Preview
            </h3>
            <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
              {previewActive ? "Alert Active" : "Standby"}
            </span>
          </div>

          {/* Test Alert Customization Inputs */}
          <div className="space-y-2 p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-xs">
            <div className="font-semibold text-zinc-700 dark:text-zinc-300">
              Broadcast Test Parameters:
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={testTipperName}
                onChange={(e) => setTestTipperName(e.target.value)}
                placeholder="Supporter name"
                className="px-2 py-1 rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-xs"
              />
              <input
                type="number"
                value={testAmount}
                onChange={(e) => setTestAmount(Number(e.target.value))}
                placeholder="Amount (INR)"
                className="px-2 py-1 rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-xs"
              />
            </div>
            <input
              type="text"
              value={testMessage}
              onChange={(e) => setTestMessage(e.target.value)}
              placeholder="Test broadcast message"
              className="w-full px-2 py-1 rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-xs"
            />
          </div>

          {/* OBS Screen Canvas */}
          <div className="relative aspect-[4/3] w-full rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center p-4 overflow-hidden">
            {/* Subtle OBS grid background */}
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

            {previewActive ? (
              <div className="relative z-10 p-5 rounded-2xl bg-zinc-900/90 border border-zinc-700 text-center space-y-2 animate-alert-pop shadow-2xl backdrop-blur-md max-w-xs">
                <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                  New Direct UPI Tip!
                </div>
                <div className="text-2xl font-display font-extrabold text-white">
                  {formatINR(testAmount)}
                </div>
                <div className="text-xs font-semibold text-zinc-200">
                  {testTipperName}
                </div>
                <div className="text-xs text-zinc-400 bg-zinc-800/80 p-2 rounded-lg border border-zinc-700">
                  &ldquo;{testMessage}&rdquo;
                </div>
              </div>
            ) : (
              <div className="text-center space-y-2 text-zinc-500 text-xs">
                <BellIcon className="w-8 h-8 mx-auto text-zinc-600 opacity-60" />
                <div>Transparent OBS Canvas</div>
                <div className="text-[11px] text-zinc-600">
                  Click &ldquo;Trigger Test Alert&rdquo; to test pop-up broadcast
                </div>
              </div>
            )}
          </div>

          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
            OBS Integration Tip: In OBS Studio, add a Browser Source with URL, width 800, height 600, and ensure &ldquo;Shutdown source when not visible&rdquo; is unchecked.
          </div>
        </div>
      </div>
    </div>
  );
}

export default AlertsSection;
