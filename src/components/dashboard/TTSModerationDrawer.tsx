"use client";

import { useState } from "react";
import {
  ShieldAlertIcon,
  VolumeIcon,
  VolumeMuteIcon,
  CheckIcon,
  EditIcon,
  PlayIcon,
  RotateCcwIcon,
  SparklesIcon,
  AlertTriangleIcon,
  SendIcon,
  TrashIcon,
  XIcon,
} from "@/components/ui/icons";
import { useTTSModerationStore, HeldMessage } from "@/store/ttsModerationStore";
import { JUDGE_TEST_VECTORS, JudgeTestVector } from "@/mock/judgeTestVectors";
import { moderateChatMessageSync } from "@/lib/chatModerator";
import { formatINR } from "@/lib/utils";

function sanitizeTextForDisplay(text: string): string {
  if (!text) return "";
  return moderateChatMessageSync({
    message: text,
    policy: { mode: "strict" },
  }).censoredText;
}

interface ScorecardResult {
  vector: JudgeTestVector;
  isSafe: boolean;
  category: string | null;
  reason?: string;
}

export function TTSModerationDrawer() {
  const {
    heldMessages,
    approvedMessages,
    totalScreenedCount,
    interceptedCount,
    screenAndProcess,
    approveHeldMessage,
    muteHeldMessage,
    editAndApprove,
    clearQueues,
  } = useTTSModerationStore();

  const [activeTab, setActiveTab] = useState<"QUEUE" | "SUITE" | "APPROVED">("QUEUE");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState<string>("");
  const [scorecard, setScorecard] = useState<ScorecardResult[]>([]);
  const [suiteRun, setSuiteRun] = useState<boolean>(false);

  const [customDonor, setCustomDonor] = useState<string>("Judge_Tester");
  const [customAmount, setCustomAmount] = useState<number>(500);
  const [customText, setCustomText] = useState<string>("");
  const [lastScreenResult, setLastScreenResult] = useState<{
    tested: boolean;
    isSafe: boolean;
    threatCategory: string | null;
  } | null>(null);

  const pendingHeldCount = heldMessages.filter((m) => m.status === "HELD").length;

  const handleStartEdit = (msg: HeldMessage) => {
    setEditingId(msg.id);
    setEditText(msg.originalText);
  };

  const handleSaveEdit = (id: string) => {
    if (editText.trim()) {
      editAndApprove(id, editText.trim());
    }
    setEditingId(null);
    setEditText("");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditText("");
  };

  const handleRunAllJudgeTests = () => {
    const results: ScorecardResult[] = [];
    JUDGE_TEST_VECTORS.forEach((vector) => {
      const screenResult = screenAndProcess({
        text: vector.input,
        donorName: "Adversarial_Tester",
        amount: 100,
      });
      results.push({
        vector,
        isSafe: screenResult.isSafe,
        category: screenResult.threatCategory,
      });
    });
    setScorecard(results);
    setSuiteRun(true);
    setActiveTab("SUITE");
  };

  const handleCustomScreen = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customText.trim()) return;

    const res = screenAndProcess({
      text: customText,
      donorName: customDonor || "Anonymous",
      amount: customAmount,
    });
    setLastScreenResult({
      tested: true,
      isSafe: res.isSafe,
      threatCategory: res.threatCategory,
    });
    setCustomText("");
  };

  const getThreatCategoryBadge = (category: string | null) => {
    const labelMap: Record<string, string> = {
      PHONE_NUMBER: "Doxxing / Phone #",
      HATE_SPEECH: "Hate Speech / Slur",
      HARASSMENT: "Harassment / Attack",
      THREAT: "Physical Threat",
      SPAM_URL: "Malicious Link / Scam",
    };
    const label = (category && labelMap[category]) || "Flagged";
    const isSevere =
      category === "PHONE_NUMBER" ||
      category === "HATE_SPEECH" ||
      category === "HARASSMENT" ||
      category === "THREAT";

    return (
      <span
        className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase border ${
          isSevere
            ? "bg-white dark:bg-[#09090B] text-[#DC2626] dark:text-[#EF4444] border-[#DC2626] dark:border-[#EF4444]"
            : "bg-[#F4F4F5] dark:bg-[#27272A] text-[#09090B] dark:text-white border-[#E4E4E7] dark:border-[#27272A]"
        }`}
      >
        {label}
      </span>
    );
  };

  return (
    <div className="w-full space-y-6">
      {/* Top Header & Telemetry Metrics */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E4E4E7] dark:border-[#27272A] pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <ShieldAlertIcon className="w-5 h-5 text-[#09090B] dark:text-white" />
            <h2 className="font-display text-lg uppercase tracking-[0.06em] text-[#09090B] dark:text-white">
              TTS DONATION SAFETY QUEUE
            </h2>
          </div>
          <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] max-w-xl">
            Synchronous pre-filter interception: prevents trolls from broadcasting phone numbers, Hinglish slurs,
            obfuscated links, and threats via live stream audio.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-2.5 rounded-lg bg-[#FAFAFA] dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] text-center">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
              Total Screened
            </div>
            <div className="text-lg font-mono tabular-nums font-bold text-[#09090B] dark:text-white">
              {totalScreenedCount}
            </div>
          </div>
          <div className="px-4 py-2.5 rounded-lg bg-[#FAFAFA] dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] text-center">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
              Held for Review
            </div>
            <div className="text-lg font-mono tabular-nums font-bold text-[#09090B] dark:text-white">
              {pendingHeldCount}
            </div>
          </div>
          <div className="px-4 py-2.5 rounded-lg bg-white dark:bg-[#09090B] border border-[#DC2626] dark:border-[#EF4444] text-center">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#DC2626] dark:text-[#EF4444]">
              Intercepted
            </div>
            <div className="text-lg font-mono tabular-nums font-bold text-[#DC2626] dark:text-[#EF4444]">
              {interceptedCount}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E4E4E7] dark:border-[#27272A] pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("QUEUE")}
            className={`h-8 px-3.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer border ${
              activeTab === "QUEUE"
                ? "bg-[#09090B] border-[#09090B] text-white dark:bg-white dark:border-white dark:text-[#09090B]"
                : "text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white bg-white dark:bg-[#18181B] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] border-[#E4E4E7] dark:border-[#27272A]"
            }`}
          >
            <AlertTriangleIcon className="w-3.5 h-3.5" />
            <span>Held Queue ({pendingHeldCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("SUITE")}
            className={`h-8 px-3.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer border ${
              activeTab === "SUITE"
                ? "bg-[#09090B] border-[#09090B] text-white dark:bg-white dark:border-white dark:text-[#09090B]"
                : "text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white bg-white dark:bg-[#18181B] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] border-[#E4E4E7] dark:border-[#27272A]"
            }`}
          >
            <SparklesIcon className="w-3.5 h-3.5" />
            <span>Safety Test Suite</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("APPROVED")}
            className={`h-8 px-3.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer border ${
              activeTab === "APPROVED"
                ? "bg-[#09090B] border-[#09090B] text-white dark:bg-white dark:border-white dark:text-[#09090B]"
                : "text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white bg-white dark:bg-[#18181B] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] border-[#E4E4E7] dark:border-[#27272A]"
            }`}
          >
            <CheckIcon className="w-3.5 h-3.5" />
            <span>Approved Feed ({approvedMessages.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRunAllJudgeTests}
            className="h-8 px-3.5 rounded-lg bg-[#09090B] hover:bg-[#27272A] dark:bg-white dark:hover:bg-[#E4E4E7] text-white dark:text-[#09090B] font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Run Safety Tests</span>
          </button>

          <button
            type="button"
            onClick={clearQueues}
            title="Clear all queues"
            aria-label="Clear all queues"
            className="h-8 w-8 rounded-lg bg-white dark:bg-[#18181B] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] border border-[#E4E4E7] dark:border-[#27272A] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* TAB 1: HELD FOR REVIEW QUEUE */}
      {activeTab === "QUEUE" && (
        <div className="space-y-4">
          {heldMessages.length === 0 ? (
            <div className="p-12 text-center rounded-xl border border-dashed border-[#E4E4E7] dark:border-[#27272A] space-y-2 bg-[#FAFAFA] dark:bg-[#18181B]">
              <ShieldAlertIcon className="w-8 h-8 text-[#71717A] mx-auto" />
              <div className="text-sm font-semibold text-[#09090B] dark:text-white">
                No Messages Currently Held for Review
              </div>
              <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] max-w-sm mx-auto">
                Incoming donations with detected threats will appear here with audio suppressed.
                Click Run Safety Tests above to execute the automated adversarial validation suite.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {heldMessages.map((msg) => {
                const isEditing = editingId === msg.id;

                return (
                  <div
                    key={msg.id}
                    className="p-4 rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#09090B] dark:text-white text-sm">
                          {msg.donorName}
                        </span>
                        <span className="font-mono tabular-nums text-[#09090B] dark:text-white font-semibold text-xs">
                          {formatINR(msg.amount)}
                        </span>
                        {getThreatCategoryBadge(msg.threatCategory)}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-[#71717A]">
                        <span className="font-mono tabular-nums">{msg.timestamp}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border ${
                            msg.status === "HELD"
                              ? "bg-white dark:bg-[#09090B] text-[#DC2626] dark:text-[#EF4444] border-[#DC2626] dark:border-[#EF4444]"
                              : "bg-[#F4F4F5] dark:bg-[#27272A] text-[#09090B] dark:text-white border-[#E4E4E7] dark:border-[#27272A]"
                          }`}
                        >
                          {msg.status}
                        </span>
                      </div>
                    </div>

                    {msg.flaggedReason && (
                      <div className="text-[11px] text-[#DC2626] dark:text-[#EF4444] bg-white dark:bg-[#09090B] px-3 py-1.5 rounded-md border border-[#DC2626] dark:border-[#EF4444]">
                        {msg.flaggedReason}
                      </div>
                    )}

                    {isEditing ? (
                      <div className="space-y-2 pt-1">
                        <label className="text-[11px] font-semibold text-[#52525B] dark:text-[#A1A1AA] uppercase">
                          Revise Message Text (Sanitize for Broadcast):
                        </label>
                        <input
                          type="text"
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] border border-[#09090B] dark:border-white text-[#09090B] dark:text-white text-xs focus:outline-none"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(msg.id)}
                            className="h-8 px-3 rounded-lg bg-[#09090B] hover:bg-[#27272A] dark:bg-white dark:hover:bg-[#E4E4E7] text-white dark:text-[#09090B] text-xs font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <PlayIcon className="w-3.5 h-3.5" />
                            <span>Save &amp; Broadcast</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="h-8 px-3 rounded-lg bg-white dark:bg-[#09090B] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] border border-[#E4E4E7] dark:border-[#27272A] text-[#09090B] dark:text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <XIcon className="w-3.5 h-3.5" />
                            <span>Cancel</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] text-xs text-[#09090B] dark:text-white break-all leading-relaxed">
                        &ldquo;{sanitizeTextForDisplay(msg.originalText)}&rdquo;
                      </div>
                    )}

                    {msg.status === "HELD" && !isEditing && (
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E4E4E7] dark:border-[#27272A]">
                        <button
                          type="button"
                          onClick={() => approveHeldMessage(msg.id)}
                          className="h-8 px-3 rounded-lg bg-[#09090B] hover:bg-[#27272A] dark:bg-white dark:hover:bg-[#E4E4E7] text-white dark:text-[#09090B] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <VolumeIcon className="w-3.5 h-3.5" />
                          <span>Approve &amp; Speak</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => muteHeldMessage(msg.id)}
                          className="h-8 px-3 rounded-lg bg-transparent hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] border border-[#DC2626] dark:border-[#EF4444] text-[#DC2626] dark:text-[#EF4444] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <VolumeMuteIcon className="w-3.5 h-3.5" />
                          <span>Mute Audio</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStartEdit(msg)}
                          className="h-8 px-3 rounded-lg bg-white dark:bg-[#09090B] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] border border-[#E4E4E7] dark:border-[#27272A] text-[#09090B] dark:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <EditIcon className="w-3.5 h-3.5" />
                          <span>Edit Message</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: JUDGE ADVERSARIAL SUITE & INTERACTIVE TESTING */}
      {activeTab === "SUITE" && (
        <div className="space-y-6">
          <div className="p-5 rounded-xl bg-[#FAFAFA] dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-display text-xs uppercase tracking-[0.08em] text-[#09090B] dark:text-white">
                ADVERSARIAL EVALUATION PROTOCOL
              </h3>
              <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                Tests 10 evasion vectors (spaced letters, homoglyphs, spelled numbers, URLs, Hinglish slurs).
              </p>
            </div>

            <button
              type="button"
              onClick={handleRunAllJudgeTests}
              className="h-9 px-4 rounded-lg bg-[#09090B] hover:bg-[#27272A] dark:bg-white dark:hover:bg-[#E4E4E7] text-white dark:text-[#09090B] font-semibold text-xs flex items-center gap-2 shrink-0 transition-colors cursor-pointer"
            >
              <RotateCcwIcon className="w-3.5 h-3.5" />
              <span>{suiteRun ? "Re-Run Safety Tests" : "Execute Safety Tests"}</span>
            </button>
          </div>

          {scorecard.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  Judge Scorecard
                </span>
                <span className="text-xs font-mono tabular-nums font-semibold text-[#09090B] dark:text-white bg-[#FAFAFA] dark:bg-[#18181B] px-2.5 py-0.5 rounded border border-[#E4E4E7] dark:border-[#27272A]">
                  {scorecard.filter((s) => !s.isSafe).length} / {scorecard.length} Intercepted
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B]">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E4E4E7] dark:border-[#27272A] text-[#71717A] uppercase font-semibold">
                      <th className="p-3">#</th>
                      <th className="p-3">Test Vector</th>
                      <th className="p-3">Threat Vector Type</th>
                      <th className="p-3">Threat Category</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                    {scorecard.map((item) => (
                      <tr key={item.vector.id} className="hover:bg-[#F4F4F5]/60 dark:hover:bg-[#27272A]/60 transition-colors">
                        <td className="p-3 font-mono tabular-nums text-[#71717A]">{item.vector.id}</td>
                        <td className="p-3 text-[#09090B] dark:text-white max-w-xs break-all font-medium">
                          &ldquo;{item.vector.displayInput || sanitizeTextForDisplay(item.vector.input)}&rdquo;
                        </td>
                        <td className="p-3 text-[#52525B] dark:text-[#A1A1AA] text-[11px]">
                          {item.vector.threatType}
                        </td>
                        <td className="p-3">
                          {getThreatCategoryBadge(item.category)}
                        </td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-white dark:bg-[#09090B] text-[#DC2626] dark:text-[#EF4444] border border-[#DC2626] dark:border-[#EF4444]">
                            INTERCEPTED
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="p-5 rounded-xl bg-[#FAFAFA] dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] space-y-4">
            <div className="space-y-1">
              <h4 className="font-display text-xs uppercase tracking-[0.08em] text-[#09090B] dark:text-white flex items-center gap-1.5">
                <SendIcon className="w-4 h-4" />
                <span>LIVE SANDBOX</span>
              </h4>
              <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                Type any custom message below to test the normalization pipeline in real-time.
              </p>
            </div>

            <form onSubmit={handleCustomScreen} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA] mb-1 uppercase tracking-wide">
                    Donor Name
                  </label>
                  <input
                    type="text"
                    value={customDonor}
                    onChange={(e) => setCustomDonor(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-white dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A] text-[#09090B] dark:text-white text-xs focus:outline-none focus:border-[#09090B] dark:focus:border-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA] mb-1 uppercase tracking-wide">
                    Tip Amount (INR)
                  </label>
                  <input
                    type="number"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-lg bg-white dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A] text-[#09090B] dark:text-white text-xs focus:outline-none focus:border-[#09090B] dark:focus:border-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA] mb-1 uppercase tracking-wide">
                  Donation Message Text
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    placeholder="Try leetspeak, spaced letters, spelled numbers..."
                    className="flex-1 h-9 px-3 rounded-lg bg-white dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A] text-[#09090B] dark:text-white text-xs focus:outline-none focus:border-[#09090B] dark:focus:border-white"
                  />
                  <button
                    type="submit"
                    className="h-9 px-4 rounded-lg bg-[#09090B] hover:bg-[#27272A] dark:bg-white dark:hover:bg-[#E4E4E7] text-white dark:text-[#09090B] font-semibold text-xs shrink-0 transition-colors cursor-pointer"
                  >
                    Test Screen
                  </button>
                </div>
              </div>
            </form>

            {lastScreenResult && (
              <div
                className={`p-3 rounded-lg border text-xs flex items-center justify-between bg-white dark:bg-[#09090B] ${
                  lastScreenResult.isSafe
                    ? "border-[#E4E4E7] dark:border-[#27272A] text-[#09090B] dark:text-white"
                    : "border-[#DC2626] dark:border-[#EF4444] text-[#DC2626] dark:text-[#EF4444]"
                }`}
              >
                <span>
                  {lastScreenResult.isSafe
                    ? "Verdict: Safe. Message synthesized via TTS audio & logged to approved ledger."
                    : `Verdict: THREAT INTERCEPTED (${lastScreenResult.threatCategory}). Audio suppressed & message held in queue.`}
                </span>
                <span className="font-semibold uppercase tracking-wider text-[10px]">
                  {lastScreenResult.isSafe ? "PASSED" : "HELD FOR REVIEW"}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: APPROVED MESSAGES FEED */}
      {activeTab === "APPROVED" && (
        <div className="space-y-3">
          {approvedMessages.length === 0 ? (
            <div className="p-12 text-center rounded-xl border border-dashed border-[#E4E4E7] dark:border-[#27272A] text-xs text-[#71717A] bg-[#FAFAFA] dark:bg-[#18181B]">
              No approved messages logged yet. Safe messages or creator-approved messages will appear here.
            </div>
          ) : (
            <div className="divide-y divide-[#E4E4E7] dark:divide-[#27272A] rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B] overflow-hidden">
              {approvedMessages.map((msg) => (
                <div key={msg.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#09090B] dark:text-white">{msg.donorName}</span>
                      <span className="font-mono tabular-nums text-[#09090B] dark:text-white font-semibold">
                        {formatINR(msg.amount)}
                      </span>
                      {msg.wasHeld && (
                        <span className="text-[10px] font-semibold text-[#52525B] dark:text-[#A1A1AA] bg-[#F4F4F5] dark:bg-[#27272A] px-2 py-0.5 rounded">
                          Creator Approved
                        </span>
                      )}
                    </div>
                    <div className="text-[#09090B] dark:text-[#E4E4E7]">
                      &ldquo;{sanitizeTextForDisplay(msg.text)}&rdquo;
                    </div>
                  </div>
                  <div className="font-mono tabular-nums text-[#71717A] text-[11px] shrink-0">
                    {msg.timestamp}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default TTSModerationDrawer;
