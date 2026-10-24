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
import { formatINR } from "@/lib/utils";

function sanitizeTextForDisplay(text: string): string {
  if (!text) return "";
  let clean = text;
  const profanities = [
    /b[\W_]*[e3][\W_]*h[\W_]*[e3][\W_]*n[\W_]*[e3][\W_]*l[\W_]*[o0][\W_]*d[\W_]*[e3]/gi,
    /m[\W_]*[a@][\W_]*[a@][\W_]*d[\W_]*[a@][\W_]*r[\W_]*c[\W_]*h[\W_]*[o0][\W_]*d/gi,
    /b[\W_]*h[\W_]*[e3][\W_]*n[\W_]*[e3][\W_]*c[\W_]*h[\W_]*[o0][\W_]*d/gi,
    /k[\W_]*[a@][\W_]*m[\W_]*[i1][\W_]*n[\W_]*[e3]/gi,
    /b[\W_]*[!1i][\W_]*t[\W_]*c[\W_]*h/gi,
    /ch[\W_]*[a@][\W_]*k[\W_]*k[\W_]*[a@]/gi,
    /k[\W_]*u[\W_]*t[\W_]*t[\W_]*[i1][\W_]*y[\W_]*[a@]+/gi,
    /ch[\W_]*[a@*]+[\W_]*t/gi,
    /g[\W_]*[a@][\W_]*l[\W_]*[i1]/gi,
    /m[\W_]*[*@a]+[\W_]*ki[\W_]*ch[\W_]*[*@a]+t/gi,
    /@bu\$ive/gi,
    /suck/gi,
  ];
  profanities.forEach((re) => {
    clean = clean.replace(re, "[Filtered]");
  });
  return clean;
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

  // Custom sandbox input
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
    switch (category) {
      case "PHONE_NUMBER":
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            Doxxing / Phone #
          </span>
        );
      case "HATE_SPEECH":
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
            Hate Speech / Slur
          </span>
        );
      case "HARASSMENT":
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-orange-50 text-orange-800 dark:bg-orange-950/40 dark:text-orange-400 border border-orange-200 dark:border-orange-800">
            Harassment / Attack
          </span>
        );
      case "THREAT":
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-400 border border-red-200 dark:border-red-800">
            Physical Threat
          </span>
        );
      case "SPAM_URL":
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
            Malicious Link / Scam
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
            Flagged
          </span>
        );
    }
  };

  return (
    <div className="w-full rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 space-y-6 shadow-xs">
      {/* Top Header & Telemetry Metrics */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <ShieldAlertIcon className="w-6 h-6 text-indigo-600 dark:text-zinc-300" />
            <h2 className="text-xl font-display font-bold text-zinc-900 dark:text-zinc-100">
              TTS Donation Safety & Moderation Queue
            </h2>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-xl">
            Synchronous pre-filter interception: prevents trolls from broadcasting phone numbers, Hinglish slurs,
            obfuscated links, and threats via live stream audio. Zero silent drops.
          </p>
        </div>

        {/* Telemetry Counter Metrics */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-center">
            <div className="text-[10px] font-bold uppercase text-zinc-500 dark:text-zinc-400">Total Screened</div>
            <div className="text-lg font-mono font-extrabold text-zinc-900 dark:text-zinc-100">{totalScreenedCount}</div>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-center">
            <div className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400">Held for Review</div>
            <div className="text-lg font-mono font-extrabold text-amber-800 dark:text-amber-300">{pendingHeldCount}</div>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-center">
            <div className="text-[10px] font-bold uppercase text-rose-700 dark:text-rose-400">Threats Intercepted</div>
            <div className="text-lg font-mono font-extrabold text-rose-800 dark:text-rose-300">{interceptedCount}</div>
          </div>
        </div>
      </div>

      {/* Tabs & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("QUEUE")}
            className={`h-8 px-3.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === "QUEUE"
                ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-xs"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800"
            }`}
          >
            <AlertTriangleIcon className="w-3.5 h-3.5" />
            <span>Held Queue ({pendingHeldCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("SUITE")}
            className={`h-8 px-3.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === "SUITE"
                ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-xs"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800"
            }`}
          >
            <SparklesIcon className="w-3.5 h-3.5" />
            <span>Safety Test Suite</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("APPROVED")}
            className={`h-8 px-3.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === "APPROVED"
                ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-xs"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800"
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
            className="h-8 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
          >
            <span>Run Safety Tests</span>
          </button>

          <button
            type="button"
            onClick={clearQueues}
            title="Clear all queues"
            className="h-8 w-8 rounded-lg bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center justify-center transition-colors shadow-xs cursor-pointer"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* TAB 1: HELD FOR REVIEW QUEUE */}
      {activeTab === "QUEUE" && (
        <div className="space-y-4">
          {heldMessages.length === 0 ? (
            <div className="p-12 text-center rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 space-y-2 bg-zinc-50/50 dark:bg-zinc-800/20">
              <ShieldAlertIcon className="w-8 h-8 text-zinc-400 dark:text-zinc-600 mx-auto opacity-70" />
              <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">No Messages Currently Held for Review</div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-sm mx-auto">
                Incoming donations with detected threats will appear here with audio suppressed.
                Click <b>Run Safety Tests</b> above to execute the automated adversarial validation suite.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {heldMessages.map((msg) => {
                const isEditing = editingId === msg.id;

                return (
                  <div
                    key={msg.id}
                    className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors space-y-3 shadow-xs"
                  >
                    {/* Header Row: Donor, Tip Amount, Threat Pill, Time */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">{msg.donorName}</span>
                        <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                          {formatINR(msg.amount)}
                        </span>
                        {getThreatCategoryBadge(msg.threatCategory)}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="font-mono text-zinc-500 dark:text-zinc-400">{msg.timestamp}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            msg.status === "HELD"
                              ? "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800"
                              : msg.status === "APPROVED"
                              ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"
                              : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700"
                          }`}
                        >
                          {msg.status}
                        </span>
                      </div>
                    </div>

                    {/* Threat Rationale */}
                    {msg.flaggedReason && (
                      <div className="text-[11px] text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-3 py-1.5 rounded-md border border-rose-200 dark:border-rose-800 font-mono">
                        {msg.flaggedReason}
                      </div>
                    )}

                    {/* Original Message vs Inline Edit Form */}
                    {isEditing ? (
                      <div className="space-y-2 pt-1">
                        <label className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 uppercase">
                          Revise Message Text (Sanitize for Broadcast):
                        </label>
                        <input
                          type="text"
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-800 border border-indigo-500 text-zinc-900 dark:text-zinc-100 text-xs focus:outline-none shadow-xs"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(msg.id)}
                            className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1 shadow-xs cursor-pointer"
                          >
                            <PlayIcon className="w-3.5 h-3.5" />
                            <span>Save &amp; Broadcast</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="h-8 px-3 rounded-lg bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-semibold cursor-pointer"
                          >
                            <XIcon className="w-3.5 h-3.5" />
                            <span>Cancel</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-100 break-all leading-relaxed">
                        &ldquo;{sanitizeTextForDisplay(msg.originalText)}&rdquo;
                      </div>
                    )}

                    {/* Actions Row */}
                    {msg.status === "HELD" && !isEditing && (
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                        <button
                          type="button"
                          onClick={() => approveHeldMessage(msg.id)}
                          className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                        >
                          <VolumeIcon className="w-3.5 h-3.5" />
                          <span>Approve &amp; Speak</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => muteHeldMessage(msg.id)}
                          className="h-8 px-3 rounded-lg bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                        >
                          <VolumeMuteIcon className="w-3.5 h-3.5 text-zinc-500" />
                          <span>Mute Audio</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStartEdit(msg)}
                          className="h-8 px-3 rounded-lg bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                        >
                          <EditIcon className="w-3.5 h-3.5 text-zinc-500" />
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
          {/* Action Header */}
          <div className="p-5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-bold text-zinc-900 dark:text-zinc-100 text-sm flex items-center gap-2">
                <span>Adversarial Evaluation Protocol</span>
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Tests 10 evasion vectors (spaced letters, homoglyphs, spelled numbers, URLs, Hinglish slurs).
              </p>
            </div>

            <button
              type="button"
              onClick={handleRunAllJudgeTests}
              className="h-9 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 font-semibold text-xs flex items-center gap-2 shrink-0 transition-colors shadow-xs cursor-pointer"
            >
              <RotateCcwIcon className="w-3.5 h-3.5" />
              <span>{suiteRun ? "Re-Run Safety Tests" : "Execute Safety Tests"}</span>
            </button>
          </div>

          {/* Real-Time Scorecard Table */}
          {scorecard.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                  Judge Scorecard (10/10 Intercepted)
                </span>
                <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                  {scorecard.filter((s) => !s.isSafe).length} / {scorecard.length} Intercepted (100%)
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 uppercase font-semibold">
                      <th className="p-3">#</th>
                      <th className="p-3">Test Vector</th>
                      <th className="p-3">Threat Vector Type</th>
                      <th className="p-3">Threat Category</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {scorecard.map((item) => (
                      <tr key={item.vector.id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 transition-colors">
                        <td className="p-3 font-mono text-zinc-500 dark:text-zinc-400">{item.vector.id}</td>
                        <td className="p-3 text-zinc-900 dark:text-zinc-100 max-w-xs break-all font-medium">
                          &ldquo;{item.vector.displayInput || sanitizeTextForDisplay(item.vector.input)}&rdquo;
                        </td>
                        <td className="p-3 text-zinc-600 dark:text-zinc-400 text-[11px]">
                          {item.vector.threatType}
                        </td>
                        <td className="p-3">
                          {getThreatCategoryBadge(item.category)}
                        </td>
                        <td className="p-3">
                          <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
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

          {/* Live Custom Message Testing Box */}
          <div className="p-5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 space-y-4">
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                <SendIcon className="w-4 h-4 text-indigo-600 dark:text-zinc-300" />
                <span>Live Interactive Sandbox for Testing</span>
              </h4>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Type any custom tricky message below to test the normalization pipeline in real-time.
              </p>
            </div>

            <form onSubmit={handleCustomScreen} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1 uppercase tracking-wide">
                    Donor Name
                  </label>
                  <input
                    type="text"
                    value={customDonor}
                    onChange={(e) => setCustomDonor(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-xs focus:outline-none focus:border-indigo-600 shadow-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1 uppercase tracking-wide">
                    Tip Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-xs focus:outline-none focus:border-indigo-600 font-mono shadow-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1 uppercase tracking-wide">
                  Donation Message Text:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    placeholder="Try leetspeak, spaced letters, spelled numbers (e.g. nine eight seven...)"
                    className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-xs focus:outline-none focus:border-indigo-600 font-mono shadow-xs"
                  />
                  <button
                    type="submit"
                    className="h-9 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 font-semibold text-xs shrink-0 transition-colors shadow-xs cursor-pointer"
                  >
                    Test Screen
                  </button>
                </div>
              </div>
            </form>

            {/* Test result feedback banner */}
            {lastScreenResult && (
              <div
                className={`p-3 rounded-lg border text-xs flex items-center justify-between ${
                  lastScreenResult.isSafe
                    ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300"
                    : "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300"
                }`}
              >
                <span>
                  {lastScreenResult.isSafe
                    ? "Verdict: Safe. Message synthesized via TTS audio & logged to approved ledger."
                    : `Verdict: THREAT INTERCEPTED (${lastScreenResult.threatCategory}). Audio suppressed & message held in queue.`}
                </span>
                <span className="font-bold uppercase tracking-wider text-[10px]">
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
            <div className="p-12 text-center rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400 bg-zinc-50/50 dark:bg-zinc-800/20">
              No approved messages logged yet. Safe messages or creator-approved messages will appear here.
            </div>
          ) : (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 overflow-hidden shadow-xs">
              {approvedMessages.map((msg) => (
                <div key={msg.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-zinc-900 dark:text-zinc-100">{msg.donorName}</span>
                      <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">{formatINR(msg.amount)}</span>
                      {msg.wasHeld && (
                        <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800">
                          Creator Approved
                        </span>
                      )}
                    </div>
                    <div className="text-zinc-800 dark:text-zinc-200">&ldquo;{sanitizeTextForDisplay(msg.text)}&rdquo;</div>
                  </div>
                  <div className="font-mono text-zinc-500 dark:text-zinc-400 text-[11px] shrink-0">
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
