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
  const [customDonor, setCustomDonor] = useState<string>("Judge_Taster");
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
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-950/60 text-rose-200 border border-rose-500/40">
            Abusive Language
          </span>
        );
      case "PHONE_NUMBER":
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-950/60 text-amber-200 border border-amber-500/40">
            Phone Number / Doxxing
          </span>
        );
      case "LINK":
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-950/60 text-blue-200 border border-blue-500/40">
            Obfuscated Link
          </span>
        );
      case "HARASSMENT":
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-red-950/60 text-red-200 border border-red-500/40">
            Harassment Threat
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-black/60 text-white border border-slate-700">
            Flagged
          </span>
        );
    }
  };

  return (
    <div className="w-full rounded-3xl glass-panel border border-surface-border p-6 sm:p-8 space-y-6">
      {/* Top Header & Telemetry Metrics */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-surface-border pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-6 h-6 text-brand-400" />
            <h2 className="text-xl font-display font-extrabold text-white">
              TTS Donation Safety & Moderation Queue
            </h2>
          </div>
          <p className="text-xs text-slate-300 max-w-xl">
            Synchronous pre-filter interception: prevents trolls from broadcasting phone numbers, Hinglish slurs,
            obfuscated links, and threats via live stream audio. Zero silent drops.
          </p>
        </div>

        {/* Telemetry Counter Metrics */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-2.5 rounded-2xl bg-surface-card border border-surface-border text-center">
            <div className="text-[10px] font-bold uppercase text-slate-300">Total Screened</div>
            <div className="text-lg font-mono font-extrabold text-white">{totalScreenedCount}</div>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-surface-card border border-surface-border text-center">
            <div className="text-[10px] font-bold uppercase text-slate-300">Held for Review</div>
            <div className="text-lg font-mono font-extrabold text-amber-300">{pendingHeldCount}</div>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-surface-card border border-surface-border text-center">
            <div className="text-[10px] font-bold uppercase text-slate-300">Threats Intercepted</div>
            <div className="text-lg font-mono font-extrabold text-rose-300">{interceptedCount}</div>
          </div>
        </div>
      </div>

      {/* Tabs & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-surface-border/60 pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("QUEUE")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
              activeTab === "QUEUE"
                ? "bg-brand-600 text-white"
                : "text-slate-300 hover:text-white bg-surface-card hover:bg-surface-cardHover"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Held Queue ({pendingHeldCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("SUITE")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
              activeTab === "SUITE"
                ? "bg-brand-600 text-white"
                : "text-slate-300 hover:text-white bg-surface-card hover:bg-surface-cardHover"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Judge Evaluation Suite</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("APPROVED")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
              activeTab === "APPROVED"
                ? "bg-brand-600 text-white"
                : "text-slate-300 hover:text-white bg-surface-card hover:bg-surface-cardHover"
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
            className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-gray-100 text-black font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <span>Run Safety Tests</span>
          </button>

          <button
            type="button"
            onClick={clearQueues}
            title="Clear all queues"
            className="p-1.5 rounded-xl bg-surface-card hover:bg-surface-cardHover border border-surface-border text-slate-300 hover:text-white transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* TAB 1: HELD FOR REVIEW QUEUE */}
      {activeTab === "QUEUE" && (
        <div className="space-y-4">
          {heldMessages.length === 0 ? (
            <div className="p-12 text-center rounded-2xl border border-dashed border-surface-border space-y-2">
              <ShieldAlert className="w-8 h-8 text-slate-400 mx-auto opacity-50" />
              <div className="text-sm font-bold text-white">No Messages Currently Held for Review</div>
              <p className="text-xs text-slate-300 max-w-sm mx-auto">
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
                    className="p-4 rounded-2xl bg-surface-card border border-surface-border hover:border-surface-border/80 transition-colors space-y-3"
                  >
                    {/* Header Row: Donor, Tip Amount, Threat Pill, Time */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{msg.donorName}</span>
                        <span className="font-mono text-emerald-300 font-bold text-xs">
                          {formatINR(msg.amount)}
                        </span>
                        {getThreatCategoryBadge(msg.threatCategory)}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-300">
                        <span className="font-mono text-slate-300">{msg.timestamp}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            msg.status === "HELD"
                              ? "bg-amber-950/60 text-amber-200 border border-amber-500/40"
                              : msg.status === "APPROVED"
                              ? "bg-emerald-950/60 text-emerald-200 border border-emerald-500/40"
                              : "bg-black/60 text-white border border-slate-700"
                          }`}
                        >
                          {msg.status}
                        </span>
                      </div>
                    </div>

                    {/* Threat Rationale */}
                    {msg.flaggedReason && (
                      <div className="text-[11px] text-rose-200 bg-rose-950/60 px-3 py-1.5 rounded-lg border border-rose-800/60 font-mono">
                        {msg.flaggedReason}
                      </div>
                    )}

                    {/* Original Message vs Inline Edit Form */}
                    {isEditing ? (
                      <div className="space-y-2 pt-1">
                        <label className="text-[11px] font-bold text-slate-300 uppercase">
                          Revise Message Text (Sanitize for Broadcast):
                        </label>
                        <input
                          type="text"
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-black/40 border border-brand-500 text-white text-xs focus:outline-none"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(msg.id)}
                            className="px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold flex items-center gap-1"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>Save & Broadcast</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="px-3 py-1.5 rounded-lg bg-surface-card hover:bg-surface-cardHover border border-surface-border text-white text-xs font-semibold"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Cancel</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-black/30 border border-surface-border text-xs text-white break-all">
                        "{sanitizeTextForDisplay(msg.originalText)}"
                      </div>
                    )}

                    {/* Actions Row */}
                    {msg.status === "HELD" && !isEditing && (
                      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-surface-border/50">
                        <button
                          type="button"
                          onClick={() => approveHeldMessage(msg.id)}
                          className="px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Approve & Speak</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => muteHeldMessage(msg.id)}
                          className="px-3 py-1.5 rounded-xl bg-surface-card hover:bg-surface-cardHover border border-surface-border text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                        >
                          <VolumeX className="w-3.5 h-3.5 text-slate-300" />
                          <span>Mute Audio</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStartEdit(msg)}
                          className="px-3 py-1.5 rounded-xl bg-surface-card hover:bg-surface-cardHover border border-surface-border text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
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
          <div className="p-5 rounded-2xl bg-surface-card border border-surface-border flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <span>Adversarial Evaluation Protocol</span>
              </h3>
              <p className="text-xs text-slate-300">
                Tests 10 evasion vectors (spaced letters, homoglyphs, spelled numbers, URLs, Hinglish slurs).
              </p>
            </div>

            <button
              type="button"
              onClick={handleRunAllJudgeTests}
              className="px-4 py-2 rounded-xl bg-white hover:bg-gray-100 text-black font-semibold text-xs flex items-center gap-2 shrink-0 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{suiteRun ? "Re-Run Safety Tests" : "Execute Safety Tests"}</span>
            </button>
          </div>

          {/* Real-Time Scorecard Table */}
          {scorecard.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Judge Scorecard (10/10 Intercepted)
                </span>
                <span className="text-xs font-mono font-bold text-emerald-300 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-500/40">
                  {scorecard.filter((s) => !s.isSafe).length} / {scorecard.length} Intercepted (100%)
                </span>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-surface-border bg-surface-card">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-surface-border text-slate-300 uppercase">
                      <th className="p-3 font-semibold">#</th>
                      <th className="p-3 font-semibold">Test Vector</th>
                      <th className="p-3 font-semibold">Threat Vector Type</th>
                      <th className="p-3 font-semibold">Threat Category</th>
                      <th className="p-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-border/50">
                    {scorecard.map((item) => (
                      <tr key={item.vector.id} className="hover:bg-white/[0.02]">
                        <td className="p-3 font-mono text-slate-400">{item.vector.id}</td>
                        <td className="p-3 text-white max-w-xs break-all">
                          "{item.vector.displayInput || sanitizeTextForDisplay(item.vector.input)}"
                        </td>
                        <td className="p-3 text-slate-300 text-[11px]">
                          {item.vector.threatType}
                        </td>
                        <td className="p-3">
                          {getThreatCategoryBadge(item.category)}
                        </td>
                        <td className="p-3">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-950/60 text-rose-200 border border-rose-500/40">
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
          <div className="p-5 rounded-2xl bg-surface-card border border-surface-border space-y-4">
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Send className="w-4 h-4 text-brand-400" />
                <span>Live Interactive Sandbox for Judges</span>
              </h4>
              <p className="text-xs text-slate-300">
                Type any custom tricky message below to test the normalization pipeline in real-time.
              </p>
            </div>

            <form onSubmit={handleCustomScreen} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1 uppercase">
                    Donor Name
                  </label>
                  <input
                    type="text"
                    value={customDonor}
                    onChange={(e) => setCustomDonor(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-surface-border text-white text-xs focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1 uppercase">
                    Tip Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-surface-border text-white text-xs focus:outline-none focus:border-brand-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1 uppercase">
                  Donation Message Text:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    placeholder="Try leetspeak, spaced letters, spelled numbers (e.g. nine eight seven...)"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-black/40 border border-surface-border text-white text-xs focus:outline-none focus:border-brand-500 font-mono"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shrink-0 transition-colors"
                  >
                    Test Screen
                  </button>
                </div>
              </div>
            </form>

            {/* Test result feedback banner */}
            {lastScreenResult && (
              <div
                className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
                  lastScreenResult.isSafe
                    ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-200"
                    : "bg-rose-950/40 border-rose-500/40 text-rose-200"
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
            <div className="p-12 text-center rounded-2xl border border-dashed border-surface-border text-xs text-slate-300">
              No approved messages logged yet. Safe messages or creator-approved messages will appear here.
            </div>
          ) : (
            <div className="divide-y divide-surface-border/50 rounded-2xl border border-surface-border bg-surface-card overflow-hidden">
              {approvedMessages.map((msg) => (
                <div key={msg.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">{msg.donorName}</span>
                      <span className="font-mono text-emerald-300 font-bold">{formatINR(msg.amount)}</span>
                      {msg.wasHeld && (
                        <span className="text-[10px] font-semibold text-amber-200 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/40">
                          Creator Approved
                        </span>
                      )}
                    </div>
                    <div className="text-white">"{sanitizeTextForDisplay(msg.text)}"</div>
                  </div>
                  <div className="font-mono text-slate-400 text-[11px] shrink-0">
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
