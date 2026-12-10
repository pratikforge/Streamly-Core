"use client";

import { useCallback, useEffect, useState } from "react";
import type { ChatModerationPolicy, ChatModerationResult } from "@/lib/chatModerator";
import type { ChatModerationLogEntry, ModerationStats } from "@/lib/moderationStore";
import type { ModerationAction, ModerationMode } from "@/types/caadpContracts";
import {
  CheckIcon,
  SendIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  TrashIcon,
  XIcon,
} from "@/components/ui/icons";

type PolicySelectValue = "STRICT" | "BALANCED" | "RELAXED";

function toSelectValue(mode: ModerationMode): PolicySelectValue {
  if (mode === "strict") return "STRICT";
  if (mode === "permissive") return "RELAXED";
  return "BALANCED";
}

function actionLabel(action: ModerationAction): string {
  return action.toUpperCase();
}

export function ModerationSection() {
  const [logs, setLogs] = useState<ChatModerationLogEntry[]>([]);
  const [stats, setStats] = useState<ModerationStats>({
    totalEvaluated: 0,
    allowedCount: 0,
    censoredCount: 0,
    heldCount: 0,
    blockedCount: 0,
    averageRiskScore: 0,
    currentBufferSize: 0,
    maxBufferSize: 200,
  });
  const [policy, setPolicy] = useState<ChatModerationPolicy | null>(null);
  const [filterAction, setFilterAction] = useState<"all" | ModerationAction>("all");
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [testSender, setTestSender] = useState<string>("Viewer_01");
  const [testMessage, setTestMessage] = useState<string>("");
  const [testing, setTesting] = useState<boolean>(false);
  const [lastResult, setLastResult] = useState<ChatModerationResult | null>(null);

  const [newBlockWord, setNewBlockWord] = useState<string>("");
  const [newAllowWord, setNewAllowWord] = useState<string>("");
  const [savingPolicy, setSavingPolicy] = useState<boolean>(false);

  const fetchModerationState = useCallback(async () => {
    try {
      const res = await fetch("/api/moderation?limit=100", { cache: "no-store" });
      if (!res.ok) {
        throw new Error(`Failed to load moderation state (${res.status})`);
      }
      const data = await res.json();
      setLogs(Array.isArray(data.logs) ? data.logs : []);
      if (data.stats) setStats(data.stats);
      if (data.policy) setPolicy(data.policy);
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unable to load moderation feed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchModerationState();
  }, [fetchModerationState]);

  const handleTestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testMessage.trim() || testing) return;

    setTesting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/moderation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: testMessage,
          sender: testSender.trim() || "Anonymous",
          channel: "live-chat",
          source: "chat",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Moderation evaluation failed");
      }
      setLastResult(data.result);
      setTestMessage("");
      await fetchModerationState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error evaluating message");
    } finally {
      setTesting(false);
    }
  };

  const handlePatchPolicy = async (patch: Record<string, unknown>) => {
    setSavingPolicy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/moderation", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Failed to update policy");
      }
      if (data.policy) setPolicy(data.policy);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Policy update failed");
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleEntryAction = async (id: string, action: "allow" | "block") => {
    setErrorMsg(null);
    try {
      const res = await fetch("/api/moderation", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Failed to update entry");
      }
      await fetchModerationState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Action failed");
    }
  };

  const handleAddBlockWord = async (e: React.FormEvent) => {
    e.preventDefault();
    const word = newBlockWord.trim();
    if (!word || !policy) return;
    const current = policy.customBlockedTerms ?? [];
    if (!current.some((w) => w.toLowerCase() === word.toLowerCase())) {
      await handlePatchPolicy({ customBlockedTerms: [...current, word] });
    }
    setNewBlockWord("");
  };

  const handleRemoveBlockWord = async (word: string) => {
    if (!policy) return;
    const next = (policy.customBlockedTerms ?? []).filter((w) => w !== word);
    await handlePatchPolicy({ customBlockedTerms: next });
  };

  const handleAddAllowWord = async (e: React.FormEvent) => {
    e.preventDefault();
    const word = newAllowWord.trim();
    if (!word || !policy) return;
    const current = policy.allowlistWords ?? [];
    if (!current.some((w) => w.toLowerCase() === word.toLowerCase())) {
      await handlePatchPolicy({ allowlistWords: [...current, word] });
    }
    setNewAllowWord("");
  };

  const handleRemoveAllowWord = async (word: string) => {
    if (!policy) return;
    const next = (policy.allowlistWords ?? []).filter((w) => w !== word);
    await handlePatchPolicy({ allowlistWords: next });
  };

  const visibleLogs =
    filterAction === "all" ? logs : logs.filter((entry) => entry.action === filterAction);

  return (
    <section className="w-full space-y-6">
      {/* Header & Telemetry */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#E4E4E7] dark:border-[#27272A]">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <ShieldCheckIcon className="w-5 h-5 text-[#09090B] dark:text-white" />
            <h2 className="font-display text-lg uppercase tracking-[0.06em] text-[#09090B] dark:text-white">
              CHAT GUARD WORKSTATION
            </h2>
          </div>
          <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
            Multi-stage deterministic and AI chat moderation for English, Hinglish, leetspeak, doxxing, and obfuscated links.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
          <div className="px-3.5 py-2 rounded-lg bg-[#FAFAFA] dark:bg-[#18181B]">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
              Evaluated
            </div>
            <div className="text-base font-mono tabular-nums font-semibold text-[#09090B] dark:text-white">
              {stats.totalEvaluated}
            </div>
          </div>
          <div className="px-3.5 py-2 rounded-lg bg-[#FAFAFA] dark:bg-[#18181B]">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
              Held
            </div>
            <div className="text-base font-mono tabular-nums font-semibold text-[#09090B] dark:text-white">
              {stats.heldCount}
            </div>
          </div>
          <div className="px-3.5 py-2 rounded-lg bg-white dark:bg-[#09090B] border border-[#DC2626] dark:border-[#EF4444]">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#DC2626] dark:text-[#EF4444]">
              Blocked
            </div>
            <div className="text-base font-mono tabular-nums font-semibold text-[#DC2626] dark:text-[#EF4444]">
              {stats.blockedCount}
            </div>
          </div>
          <div className="px-3.5 py-2 rounded-lg bg-[#FAFAFA] dark:bg-[#18181B]">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
              Avg Risk
            </div>
            <div className="text-base font-mono tabular-nums font-semibold text-[#09090B] dark:text-white">
              {stats.averageRiskScore}
            </div>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="px-3.5 py-2.5 rounded-lg bg-white dark:bg-[#09090B] border border-[#DC2626] dark:border-[#EF4444] text-xs text-[#DC2626] dark:text-[#EF4444] flex items-center justify-between"
        >
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="p-1 hover:opacity-75 cursor-pointer"
            aria-label="Dismiss error"
          >
            <XIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Policy Controls & Word Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-lg border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B] p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xs uppercase tracking-[0.08em] text-[#09090B] dark:text-white">
              POLICY MODE
            </h3>
            {savingPolicy && (
              <span className="text-[11px] text-[#71717A]">Saving...</span>
            )}
          </div>

          <div className="space-y-2">
            <label
              htmlFor="moderation-policy-select"
              className="block text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]"
            >
              Enforcement Sensitivity
            </label>
            <select
              id="moderation-policy-select"
              value={policy ? toSelectValue(policy.mode) : "BALANCED"}
              onChange={(e) => handlePatchPolicy({ mode: e.target.value })}
              className="w-full h-9 px-3 rounded-lg bg-[#FAFAFA] border border-[#E4E4E7] text-[#09090B] focus:border-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:focus:border-white text-xs focus:outline-none"
            >
              <option value="STRICT">STRICT</option>
              <option value="BALANCED">BALANCED</option>
              <option value="RELAXED">RELAXED</option>
            </select>
          </div>

          <div className="space-y-2 pt-1">
            <label className="flex items-center justify-between text-xs text-[#09090B] dark:text-white cursor-pointer">
              <span>Block obfuscated links</span>
              <input
                type="checkbox"
                checked={policy?.blockLinks ?? true}
                onChange={(e) => handlePatchPolicy({ blockLinks: e.target.checked })}
                className="h-4 w-4 accent-[#09090B] dark:accent-white"
              />
            </label>
            <label className="flex items-center justify-between text-xs text-[#09090B] dark:text-white cursor-pointer">
              <span>Block TTS / SSML injections</span>
              <input
                type="checkbox"
                checked={policy?.blockTtsInjection ?? true}
                onChange={(e) => handlePatchPolicy({ blockTtsInjection: e.target.checked })}
                className="h-4 w-4 accent-[#09090B] dark:accent-white"
              />
            </label>
          </div>
        </div>

        <div className="rounded-lg border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B] p-4 space-y-3">
          <h3 className="font-display text-xs uppercase tracking-[0.08em] text-[#09090B] dark:text-white">
            CUSTOM BLOCKLIST
          </h3>
          <form onSubmit={handleAddBlockWord} className="flex gap-2">
            <input
              type="text"
              value={newBlockWord}
              onChange={(e) => setNewBlockWord(e.target.value)}
              placeholder="Add blocked term..."
              className="flex-1 h-9 px-3 rounded-lg bg-[#FAFAFA] border border-[#E4E4E7] text-[#09090B] placeholder:text-[#71717A] focus:border-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:focus:border-white text-xs focus:outline-none"
            />
            <button
              type="submit"
              className="h-9 px-3 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors cursor-pointer"
            >
              Add
            </button>
          </form>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
            {(policy?.customBlockedTerms ?? []).length === 0 ? (
              <span className="text-xs text-[#71717A]">No custom blocked words.</span>
            ) : (
              (policy?.customBlockedTerms ?? []).map((word) => (
                <span
                  key={word}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-[#DC2626] dark:border-[#EF4444] text-[#DC2626] dark:text-[#EF4444] bg-white dark:bg-[#09090B] text-xs"
                >
                  <span>{word}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveBlockWord(word)}
                    aria-label={`Remove ${word} from blocklist`}
                    className="hover:opacity-75 cursor-pointer"
                  >
                    <XIcon className="w-3 h-3" />
                  </button>
                </span>
              ))
            )}
          </div>
        </div>

        <div className="rounded-lg border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B] p-4 space-y-3">
          <h3 className="font-display text-xs uppercase tracking-[0.08em] text-[#09090B] dark:text-white">
            ALLOWLIST WORDS
          </h3>
          <form onSubmit={handleAddAllowWord} className="flex gap-2">
            <input
              type="text"
              value={newAllowWord}
              onChange={(e) => setNewAllowWord(e.target.value)}
              placeholder="Add safe exception..."
              className="flex-1 h-9 px-3 rounded-lg bg-[#FAFAFA] border border-[#E4E4E7] text-[#09090B] placeholder:text-[#71717A] focus:border-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:focus:border-white text-xs focus:outline-none"
            />
            <button
              type="submit"
              className="h-9 px-3 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors cursor-pointer"
            >
              Add
            </button>
          </form>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
            {(policy?.allowlistWords ?? []).length === 0 ? (
              <span className="text-xs text-[#71717A]">No allowlist exceptions.</span>
            ) : (
              (policy?.allowlistWords ?? []).map((word) => (
                <span
                  key={word}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F4F4F5] dark:bg-[#27272A] text-[#09090B] dark:text-white text-xs"
                >
                  <span>{word}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveAllowWord(word)}
                    aria-label={`Remove ${word} from allowlist`}
                    className="hover:opacity-75 cursor-pointer"
                  >
                    <XIcon className="w-3 h-3" />
                  </button>
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Live Message Tester */}
      <div className="rounded-lg border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B] p-4 space-y-4">
        <h3 className="font-display text-xs uppercase tracking-[0.08em] text-[#09090B] dark:text-white">
          LIVE MESSAGE TESTER
        </h3>
        <form onSubmit={handleTestSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={testSender}
            onChange={(e) => setTestSender(e.target.value)}
            placeholder="Sender"
            className="sm:w-40 h-9 px-3 rounded-lg bg-[#FAFAFA] border border-[#E4E4E7] text-[#09090B] placeholder:text-[#71717A] focus:border-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:focus:border-white text-xs focus:outline-none"
          />
          <input
            type="text"
            value={testMessage}
            onChange={(e) => setTestMessage(e.target.value)}
            placeholder="Test chat or donation message (English, Hinglish, leetspeak, links, phone)..."
            className="flex-1 h-9 px-3 rounded-lg bg-[#FAFAFA] border border-[#E4E4E7] text-[#09090B] placeholder:text-[#71717A] focus:border-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:focus:border-white text-xs focus:outline-none"
          />
          <button
            type="submit"
            disabled={testing || !testMessage.trim()}
            className="h-9 px-4 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <SendIcon className="w-3.5 h-3.5" />
            <span>{testing ? "Scanning..." : "Evaluate"}</span>
          </button>
        </form>

        {lastResult && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#E4E4E7] dark:border-[#27272A]">
            <div className="p-3 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] space-y-1">
              <div className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                Original Input
              </div>
              <p className="text-xs text-[#09090B] dark:text-white break-words">
                {lastResult.originalText}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                  Censored Output
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                    RISK {lastResult.riskScore}/100
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                      lastResult.action === "block" || lastResult.action === "hold"
                        ? "text-[#DC2626] dark:text-[#EF4444]"
                        : "text-[#09090B] dark:text-white"
                    }`}
                  >
                    {actionLabel(lastResult.action)}
                  </span>
                </div>
              </div>
              <p className="text-xs text-[#09090B] dark:text-white break-words">
                {lastResult.censoredText}
              </p>
              {lastResult.reason && (
                <p className="text-[11px] text-[#DC2626] dark:text-[#EF4444]">
                  {lastResult.reason}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Live Moderated Stream Feed */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-display text-xs uppercase tracking-[0.08em] text-[#09090B] dark:text-white">
            LIVE MODERATED STREAM
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            {(["all", "hold", "censor", "block", "allow"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterAction(tab)}
                className={`h-7 px-2.5 rounded-md text-xs font-medium border transition-colors cursor-pointer uppercase ${
                  filterAction === tab
                    ? "bg-[#09090B] border-[#09090B] text-white dark:bg-white dark:border-white dark:text-[#09090B]"
                    : "bg-white border-[#E4E4E7] text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B] dark:bg-[#18181B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:bg-[#27272A] dark:hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-[#E4E4E7] dark:divide-[#27272A] rounded-lg border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B]">
          {loading ? (
            <div className="p-6 text-center text-xs text-[#71717A]">
              Loading moderation stream...
            </div>
          ) : visibleLogs.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#71717A]">
              No moderated messages match this filter.
            </div>
          ) : (
            visibleLogs.map((entry) => {
              const isDanger = entry.action === "block" || entry.action === "hold";
              return (
                <div
                  key={entry.id}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F4F4F5]/60 dark:hover:bg-[#27272A]/60 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#09090B] dark:text-white">
                        {entry.senderName}
                      </span>
                      <span
                        className={`text-[10px] font-semibold uppercase ${
                          isDanger
                            ? "text-[#DC2626] dark:text-[#EF4444]"
                            : "text-[#52525B] dark:text-[#A1A1AA]"
                        }`}
                      >
                        [{actionLabel(entry.action)}]
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-[#71717A]">
                        RISK {entry.riskScore}
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-[#71717A]">
                        {new Date(entry.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-xs text-[#09090B] dark:text-[#E4E4E7] break-words">
                      {entry.censoredText}
                    </p>
                    {entry.censoredText !== entry.originalText && (
                      <p className="text-[11px] text-[#71717A] break-words">
                        Original: {entry.originalText}
                      </p>
                    )}
                    {entry.reason && (
                      <div className="flex items-center gap-1 text-[11px] text-[#DC2626] dark:text-[#EF4444]">
                        <ShieldAlertIcon className="w-3 h-3 shrink-0" />
                        <span>{entry.reason}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEntryAction(entry.id, "allow")}
                      disabled={entry.action === "allow"}
                      className="h-8 px-3 rounded-lg bg-white hover:bg-[#F4F4F5] border border-[#E4E4E7] text-[#09090B] dark:bg-[#09090B] dark:hover:bg-[#27272A] dark:border-[#27272A] dark:text-white text-xs font-semibold transition-colors inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                    >
                      <CheckIcon className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEntryAction(entry.id, "block")}
                      disabled={entry.action === "block"}
                      className="h-8 px-3 rounded-lg bg-transparent border border-[#DC2626] text-[#DC2626] hover:bg-[#F4F4F5] dark:border-[#EF4444] dark:text-[#EF4444] dark:hover:bg-[#27272A] text-xs font-semibold transition-colors inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                      <span>Block</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
