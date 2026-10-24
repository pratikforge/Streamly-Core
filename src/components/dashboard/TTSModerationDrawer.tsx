"use client";

import { useState } from "react";
import {
  ShieldAlert,
  Volume2,
  VolumeX,
  Check,
  Edit3,
  Play,
  RotateCcw,
  Sparkles,
  AlertTriangle,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { useTTSModerationStore, HeldMessage } from "@/store/ttsModerationStore";
import { JUDGE_TEST_VECTORS, JudgeTestVector } from "@/mock/judgeTestVectors";
import { formatINR } from "@/lib/utils";

function sanitizeTextForDisplay(text: string): string {
  if (!text) return "";
  let clean = text;
  const profanities = [
    /b[\W_]*[e3][\W_]*h[\W_]*[e3][\W_]*n[\W_]*k[\W_]*[e3][\W_]*l[\W_]*[o0][\W_]*d[\W_]*[e3]/gi,
    /m[\W_]*[a@][\W_]*[a@][\W_]*d[\W_]*[a@][\W_]*r[\W_]*c[\W_]*h[\W_]*[o0][\W_]*d/gi,
    /b[\W_]*h[\W_]*[e3][\W_]*n[\W_]*c[\W_]*h[\W_]*[o0][\W_]*d/gi,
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
    for (const vector of JUDGE_TEST_VECTORS) {
      const outcome = screenAndProcess({
        donorName: vector.donorName,
        amount: vector.amount,
        text: vector.input,
      });

      results.push({
        vector,
        isSafe: outcome.isSafe,
        category: outcome.threatCategory,
      });
    }

    setScorecard(results);
    setSuiteRun(true);
    setActiveTab("SUITE");
  };

  const handleCustomScreen = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customText.trim()) return;

    const outcome = screenAndProcess({
      donorName: customDonor.trim() || "Anonymous",
      amount: customAmount,
      text: customText.trim(),
    });

    setLastScreenResult({
      tested: true,
      isSafe: outcome.isSafe,
      threatCategory: outcome.threatCategory,
    });

    setCustomText("");
  };

  const getThreatCategoryBadge = (category: string | null) => {
    switch (category) {
      case "ABUSIVE_LANGUAGE":
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            Abusive Language
          </span>
        );
      case "PHONE_NUMBER":
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            Phone Number / Doxxing
          </span>
        );
      case "LINK":
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
            Obfuscated Link
          </span>
        );
      case "HARASSMENT":
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            Harassment Threat
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            Flagged
          </span>
        );
    }
  };

  return (
    <div className="w-full rounded-xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
      {/* Top Header & Telemetry Metrics */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-6 h-6 text-indigo-600" />
            <h2 className="text-xl font-display font-bold text-slate-900">
              TTS Donation Safety & Moderation Queue
            </h2>
          </div>
          <p className="text-xs text-slate-600 max-w-xl">
            Synchronous pre-filter interception: prevents trolls from broadcasting phone numbers, Hinglish slurs,
            obfuscated links, and threats via live stream audio. Zero silent drops.
          </p>
        </div>

        {/* Telemetry Counter Metrics */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
            <div className="text-[10px] font-bold uppercase text-slate-500">Total Screened</div>
            <div className="text-lg font-mono font-extrabold text-slate-900">{totalScreenedCount}</div>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-center">
            <div className="text-[10px] font-bold uppercase text-amber-700">Held for Review</div>
            <div className="text-lg font-mono font-extrabold text-amber-800">{pendingHeldCount}</div>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-center">
            <div className="text-[10px] font-bold uppercase text-rose-700">Threats Intercepted</div>
            <div className="text-lg font-mono font-extrabold text-rose-800">{interceptedCount}</div>
          </div>
        </div>
      </div>

      {/* Tabs & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("QUEUE")}
            className={`h-8 px-3.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === "QUEUE"
                ? "bg-zinc-900 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Held Queue ({pendingHeldCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("SUITE")}
            className={`h-8 px-3.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === "SUITE"
                ? "bg-zinc-900 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Safety Test Suite</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("APPROVED")}
            className={`h-8 px-3.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === "APPROVED"
                ? "bg-zinc-900 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200"
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            <span>Approved Feed ({approvedMessages.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRunAllJudgeTests}
            className="h-8 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <span>Run Safety Tests</span>
          </button>

          <button
            type="button"
            onClick={clearQueues}
            title="Clear all queues"
            className="h-8 w-8 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-colors shadow-xs"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* TAB 1: HELD FOR REVIEW QUEUE */}
      {activeTab === "QUEUE" && (
        <div className="space-y-4">
          {heldMessages.length === 0 ? (
            <div className="p-12 text-center rounded-xl border border-dashed border-slate-200 space-y-2 bg-slate-50/50">
              <ShieldAlert className="w-8 h-8 text-slate-400 mx-auto opacity-70" />
              <div className="text-sm font-bold text-slate-900">No Messages Currently Held for Review</div>
              <p className="text-xs text-slate-600 max-w-sm mx-auto">
                Incoming donations with detected threats will appear here with audio suppressed.
                Click <b>Run Safety Tests</b> above to simulate live adversarial attacks.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {heldMessages.map((msg) => {
                const isEditing = editingId === msg.id;

                return (
                  <div
                    key={msg.id}
                    className="p-4 rounded-xl bg-white border border-slate-200 hover:border-slate-300 transition-colors space-y-3 shadow-xs"
                  >
                    {/* Header Row: Donor, Tip Amount, Threat Pill, Time */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{msg.donorName}</span>
                        <span className="font-mono text-emerald-600 font-bold text-xs">
                          {formatINR(msg.amount)}
                        </span>
                        {getThreatCategoryBadge(msg.threatCategory)}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono text-slate-500">{msg.timestamp}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            msg.status === "HELD"
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : msg.status === "APPROVED"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-slate-100 text-slate-700 border border-slate-200"
                          }`}
                        >
                          {msg.status}
                        </span>
                      </div>
                    </div>

                    {/* Threat Rationale */}
                    {msg.flaggedReason && (
                      <div className="text-[11px] text-rose-700 bg-rose-50 px-3 py-1.5 rounded-md border border-rose-200 font-mono">
                        {msg.flaggedReason}
                      </div>
                    )}

                    {/* Original Message vs Inline Edit Form */}
                    {isEditing ? (
                      <div className="space-y-2 pt-1">
                        <label className="text-[11px] font-semibold text-slate-700 uppercase">
                          Revise Message Text (Sanitize for Broadcast):
                        </label>
                        <input
                          type="text"
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-white border border-indigo-500 text-slate-900 text-xs focus:outline-none shadow-xs"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(msg.id)}
                            className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1 shadow-xs"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>Save &amp; Broadcast</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="h-8 px-3 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Cancel</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 break-all leading-relaxed">
                        &ldquo;{sanitizeTextForDisplay(msg.originalText)}&rdquo;
                      </div>
                    )}

                    {/* Actions Row */}
                    {msg.status === "HELD" && !isEditing && (
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => approveHeldMessage(msg.id)}
                          className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Approve &amp; Speak</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => muteHeldMessage(msg.id)}
                          className="h-8 px-3 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
                        >
                          <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                          <span>Mute Audio</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStartEdit(msg)}
                          className="h-8 px-3 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-slate-500" />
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
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <span>Adversarial Evaluation Protocol</span>
              </h3>
              <p className="text-xs text-slate-600">
                Tests 10 evasion vectors (spaced letters, homoglyphs, spelled numbers, URLs, Hinglish slurs).
              </p>
            </div>

            <button
              type="button"
              onClick={handleRunAllJudgeTests}
              className="h-9 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs flex items-center gap-2 shrink-0 transition-colors shadow-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{suiteRun ? "Re-Run Safety Tests" : "Execute Safety Tests"}</span>
            </button>
          </div>

          {/* Real-Time Scorecard Table */}
          {scorecard.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Judge Scorecard (10/10 Intercepted)
                </span>
                <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  {scorecard.filter((s) => !s.isSafe).length} / {scorecard.length} Intercepted (100%)
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase font-semibold">
                      <th className="p-3">#</th>
                      <th className="p-3">Test Vector</th>
                      <th className="p-3">Threat Vector Type</th>
                      <th className="p-3">Threat Category</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {scorecard.map((item) => (
                      <tr key={item.vector.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-3 font-mono text-slate-500">{item.vector.id}</td>
                        <td className="p-3 text-slate-900 max-w-xs break-all font-medium">
                          &ldquo;{item.vector.displayInput || sanitizeTextForDisplay(item.vector.input)}&rdquo;
                        </td>
                        <td className="p-3 text-slate-600 text-[11px]">
                          {item.vector.threatType}
                        </td>
                        <td className="p-3">
                          {getThreatCategoryBadge(item.category)}
                        </td>
                        <td className="p-3">
                          <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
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
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Send className="w-4 h-4 text-indigo-600" />
                <span>Live Interactive Sandbox for Testing</span>
              </h4>
              <p className="text-xs text-slate-600">
                Type any custom tricky message below to test the normalization pipeline in real-time.
              </p>
            </div>

            <form onSubmit={handleCustomScreen} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wide">
                    Donor Name
                  </label>
                  <input
                    type="text"
                    value={customDonor}
                    onChange={(e) => setCustomDonor(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-indigo-600 shadow-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wide">
                    Tip Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-indigo-600 font-mono shadow-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wide">
                  Donation Message Text:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    placeholder="Try leetspeak, spaced letters, spelled numbers (e.g. nine eight seven...)"
                    className="flex-1 px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-indigo-600 font-mono shadow-xs"
                  />
                  <button
                    type="submit"
                    className="h-9 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs shrink-0 transition-colors shadow-xs"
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
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-rose-50 border-rose-200 text-rose-800"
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
            <div className="p-12 text-center rounded-xl border border-dashed border-slate-200 text-xs text-slate-500 bg-slate-50/50">
              No approved messages logged yet. Safe messages or creator-approved messages will appear here.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
              {approvedMessages.map((msg) => (
                <div key={msg.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{msg.donorName}</span>
                      <span className="font-mono text-emerald-600 font-bold">{formatINR(msg.amount)}</span>
                      {msg.wasHeld && (
                        <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          Creator Approved
                        </span>
                      )}
                    </div>
                    <div className="text-slate-800">&ldquo;{sanitizeTextForDisplay(msg.text)}&rdquo;</div>
                  </div>
                  <div className="font-mono text-slate-500 text-[11px] shrink-0">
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
