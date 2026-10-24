"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Radio,
  Copy,
  Check,
  TrendingUp,
  Users,
  Target,
  ExternalLink,
  Volume2,
  ShieldCheck,
  ShieldAlert,
  Layers,
  Sliders,
  DollarSign,
  Download,
  Film,
} from "lucide-react";
import { motion } from "framer-motion";
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import { useStreamlyStore } from "@/store";
import { formatINR } from "@/lib/utils";
import { HighlightSection } from "@/components/dashboard/HighlightSection";
import { TTSModerationDrawer } from "@/components/dashboard/TTSModerationDrawer";
import { useTTSModerationStore } from "@/store/ttsModerationStore";
import { JUDGE_TEST_VECTORS } from "@/mock/judgeTestVectors";

export default function DashboardPage() {
  const { currentCreator, triggerDemoAlert } = useStreamlyStore();
  
  const [activeTab, setActiveTab] = useState<"OVERVIEW" | "HIGHLIGHTS" | "TTS_SAFETY" | "WIDGETS" | "SETTINGS" | "GOALS">("OVERVIEW");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [testSent, setTestSent] = useState<string | null>(null);

  // Settings State
  const [minAlertAmount, setMinAlertAmount] = useState<number>(50);
  const [soundVolume, setSoundVolume] = useState<number>(80);
  const [ttsEnabled, setTtsEnabled] = useState<boolean>(true);
  const [savedSettings, setSavedSettings] = useState<boolean>(false);

  // Goal State
  const [goalTitle, setGoalTitle] = useState<string>("New 4K Dual PC Streaming Setup 🚀");
  const [goalTarget, setGoalTarget] = useState<number>(150000);
  const [goalCurrent, setGoalCurrent] = useState<number>(112450);
  const [goalSaved, setGoalSaved] = useState<boolean>(false);

  const creatorSlug = currentCreator?.slug || "casetoo";
  const baseUrl = typeof window !== "undefined" ? window.location.origin : "https://streamly-amber.vercel.app";

  const widgets = [
    {
      id: "alerts",
      title: "OBS Alert Box Overlay",
      desc: "Pop-up animation, audio chime, and Hinglish TTS for live stream tips.",
      url: `${baseUrl}/overlay/alerts/${creatorSlug}`,
      recommendedDim: "800 x 600",
    },
    {
      id: "goals",
      title: "Live Donation Goal Bar",
      desc: "Transparent goal progress bar showing target and progress % for stream display.",
      url: `${baseUrl}/overlay/goals/${creatorSlug}`,
      recommendedDim: "700 x 120",
    },
    {
      id: "leaderboard",
      title: "Top Supporters Ticker",
      desc: "Monthly leaderboard ticker showcasing your VIP tippers with gold badges.",
      url: `${baseUrl}/overlay/leaderboard/${creatorSlug}`,
      recommendedDim: "650 x 160",
    },
  ];

  const handleCopy = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleTriggerTest = async (type: string) => {
    setTestSent(type);
    
    // Call server API to broadcast real SSE event to active OBS browser sources
    await fetch("/api/alerts/trigger-test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        creatorId: creatorSlug,
        tipperName: "Aarav Sharma (VIP)",
        amount: 500,
        message: "OP stream bro! Clutch gameplay tonight! 🔥",
      }),
    });

    // Also trigger client store for local preview
    triggerDemoAlert({
      tipperName: "Aarav Sharma (VIP)",
      amount: 500,
      message: "OP stream bro! Clutch gameplay tonight! 🔥",
    });

    setTimeout(() => setTestSent(null), 3000);
  };

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        creatorId: creatorSlug,
        title: goalTitle,
        targetAmount: Number(goalTarget),
        currentAmount: Number(goalCurrent),
      }),
    });
    setGoalSaved(true);
    setTimeout(() => setGoalSaved(false), 2500);
  };

  const handleLoadJudgeDemo = () => {
    // 1. Switch to Highlights tab so judge sees instant highlight generation
    setActiveTab("HIGHLIGHTS");

    // 2. Hydrate TTS Moderation queue with the 10 tricky test vectors
    const { screenAndProcess, clearQueues } = useTTSModerationStore.getState();
    clearQueues();
    JUDGE_TEST_VECTORS.forEach((vector, idx) => {
      screenAndProcess({
        id: `judge-${idx + 1}`,
        donorName: `Troll Donor #${idx + 1}`,
        amount: (idx + 1) * 100,
        text: vector.input,
      });
    });
  };

  const recentTips = [
    { id: "TXN_784920", name: "Aarav Sharma", amount: 500, time: "2 mins ago", msg: "GG! Best clutch gameplay!", status: "SETTLED" },
    { id: "TXN_784919", name: "Kunal Gaming", amount: 1000, time: "14 mins ago", msg: "Op sniper shot!", status: "SETTLED" },
    { id: "TXN_784918", name: "Priya V.", amount: 250, time: "38 mins ago", msg: "Big fan! Keep it up!", status: "SETTLED" },
    { id: "TXN_784917", name: "Anonymous", amount: 150, time: "1 hour ago", msg: "Full support bro", status: "SETTLED" },
  ];

  const sidebarTabs = [
    { id: "OVERVIEW", label: "Studio Overview", icon: Radio },
    { id: "HIGHLIGHTS", label: "AI Highlights & Clipper", icon: Film },
    { id: "TTS_SAFETY", label: "TTS Donation Safety", icon: ShieldAlert },
    { id: "WIDGETS", label: "OBS Widget Hub", icon: Layers },
    { id: "GOALS", label: "Donation Goals", icon: Target },
    { id: "SETTINGS", label: "Alert & TTS Settings", icon: Sliders },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col md:flex-row overflow-x-hidden">
      
      {/* Page Left Slide Bar (Collapsible Sidebar) */}
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen}>
        <SidebarBody className="justify-between gap-6 bg-white border-r border-slate-200">
          <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
            {/* Top Brand Logo */}
            <Link href="/" className="flex items-center gap-3 py-2 px-1 mb-4 group">
              <div className="relative w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 shadow-xs border border-slate-200">
                <Image
                  src="/brand/streamly-icon.png"
                  alt="Streamly"
                  fill
                  className="object-cover"
                />
              </div>
              <motion.span
                animate={{
                  display: sidebarOpen ? "inline-block" : "none",
                  opacity: sidebarOpen ? 1 : 0,
                }}
                className="font-display font-extrabold text-base tracking-wider text-slate-900 whitespace-pre"
              >
                STREAMLY
              </motion.span>
            </Link>

            {/* Navigation Options in Left Slide Bar */}
            <div className="flex flex-col gap-1 mt-2">
              {sidebarTabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <SidebarLink
                    key={tab.id}
                    link={{
                      label: tab.label,
                      href: "#",
                      icon: (
                        <Icon
                          className={`w-5 h-5 flex-shrink-0 transition-colors ${
                            active
                              ? "text-indigo-600"
                              : "text-slate-500 group-hover/sidebar:text-slate-900"
                          }`}
                        />
                      ),
                    }}
                    active={active}
                    onClick={() => setActiveTab(tab.id as any)}
                  />
                );
              })}
            </div>
          </div>

          {/* Bottom Streamer Account */}
          <div className="border-t border-slate-200 pt-4">
            <SidebarLink
              link={{
                label: `@${creatorSlug}`,
                href: `/creator/${creatorSlug}`,
                icon: (
                  <div className="relative w-7 h-7 rounded-full overflow-hidden border border-indigo-600 flex-shrink-0">
                    <Image
                      src="/images/creators/casetoo.jpg"
                      alt="Avatar"
                      fill
                      className="object-cover"
                    />
                  </div>
                ),
              }}
            />
          </div>
        </SidebarBody>
      </Sidebar>

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Topbar */}
        <header className="border-b border-slate-200 bg-white/95 backdrop-blur-md px-4 sm:px-8 py-3.5 flex items-center justify-between sticky top-0 z-40 shadow-xs">
          <div className="flex items-center gap-4">
            <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
              <span>PRO CREATOR</span> • 0% Platform Cut
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Global 1-Click Demo Preset Button */}
            <button
              type="button"
              onClick={handleLoadJudgeDemo}
              className="h-8 px-3 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-white flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
              title="Hydrates both AI Highlights & TTS Safety Filter with Demo Data"
            >
              <span>Load Demo Data</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("HIGHLIGHTS")}
              className={`h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border ${
                activeTab === "HIGHLIGHTS"
                  ? "bg-indigo-50 border-indigo-300 text-indigo-700"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              <span>Highlights</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("TTS_SAFETY")}
              className={`h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border ${
                activeTab === "TTS_SAFETY"
                  ? "bg-indigo-50 border-indigo-300 text-indigo-700"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>TTS Safety</span>
            </button>
            <Link
              href={`/creator/${creatorSlug}`}
              target="_blank"
              className="h-8 px-3 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <span>Public Tip Page</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </Link>
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="relative w-8 h-8 rounded-full overflow-hidden border border-slate-300">
                <Image
                  src="/images/creators/casetoo.jpg"
                  alt="Avatar"
                  fill
                  className="object-cover"
                />
              </div>
              <span className="text-xs font-bold text-slate-900 hidden md:inline capitalize">
                {creatorSlug}
              </span>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 space-y-6">
          
          {/* Navigation Tabs */}
          <div className="flex items-center gap-1.5 border-b border-slate-200 pb-3 overflow-x-auto">
            {sidebarTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`h-9 px-3.5 rounded-lg text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors shrink-0 cursor-pointer ${
                    active
                      ? "bg-zinc-900 text-white font-semibold shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: OVERVIEW */}
          {activeTab === "OVERVIEW" && (
            <div className="space-y-6 animate-fade-in">
              {/* KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {[
                  { title: "Today's Direct Earnings", value: "₹14,850", badge: "+24% vs yesterday", icon: TrendingUp },
                  { title: "Platform Cut Saved", value: "₹4,455", badge: "0% Commission", icon: ShieldCheck },
                  { title: "Monthly Total", value: "₹1,84,200", badge: "100% Direct Settlement", icon: DollarSign },
                  { title: "Unique Supporters", value: "348", badge: "94% Active Retention", icon: Users },
                ].map((kpi, idx) => {
                  const Icon = kpi.icon;
                  return (
                    <div key={idx} className="p-5 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                        <span>{kpi.title}</span>
                        <Icon className="w-4 h-4 text-indigo-600" />
                      </div>
                      <div className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
                        {kpi.value}
                      </div>
                      <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 w-fit px-2 py-0.5 rounded-md">
                        {kpi.badge}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Quick Test Alert Banner */}
              <div className="p-5 sm:p-6 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <h3 className="font-display font-bold text-base text-slate-900 flex items-center justify-center sm:justify-start gap-2">
                    <span>Broadcast Test Alert</span>
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Sends an instantaneous ₹500 tip alert to all active OBS overlays and triggers audio chime.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleTriggerTest("overview")}
                  disabled={testSent === "overview"}
                  className="h-9 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs tracking-wide transition-colors flex items-center gap-2 shrink-0 shadow-xs disabled:opacity-50"
                >
                  <span>{testSent === "overview" ? "Dispatched" : "Trigger Test Alert"}</span>
                </button>
              </div>

              {/* Recent Live Tips Ledger */}
              <div className="rounded-xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="font-display font-bold text-base text-slate-900">
                      Live Tips Feed & Bank Settlements
                    </h3>
                    <p className="text-xs text-slate-600">
                      Every transaction is settled directly into your linked UPI account with 0 delay.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="h-8 px-3 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5 shadow-xs"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-500" />
                    <span>Export CSV</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 uppercase font-semibold">
                        <th className="pb-3">Ref ID</th>
                        <th className="pb-3">Supporter</th>
                        <th className="pb-3">Message</th>
                        <th className="pb-3">Amount</th>
                        <th className="pb-3">Time</th>
                        <th className="pb-3">Settlement</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {recentTips.map((tip) => (
                        <tr key={tip.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3.5 font-mono text-slate-500">{tip.id}</td>
                          <td className="py-3.5 font-bold text-slate-900">{tip.name}</td>
                          <td className="py-3.5 text-slate-700 max-w-xs truncate">{tip.msg}</td>
                          <td className="py-3.5 font-mono font-bold text-emerald-600">{formatINR(tip.amount)}</td>
                          <td className="py-3.5 text-slate-500">{tip.time}</td>
                          <td className="py-3.5">
                            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {tip.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: AI HIGHLIGHTS & CLIPPER */}
          {activeTab === "HIGHLIGHTS" && (
            <div className="space-y-6 animate-fade-in">
              <HighlightSection />
            </div>
          )}

          {/* TAB: TTS DONATION SAFETY & MODERATION */}
          {activeTab === "TTS_SAFETY" && (
            <div className="space-y-6 animate-fade-in">
              <TTSModerationDrawer />
            </div>
          )}

          {/* TAB 3: OBS WIDGET HUB */}
          {activeTab === "WIDGETS" && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-display font-bold text-slate-900">
                  OBS Studio Browser Sources
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Copy these URLs directly into OBS Studio / Streamlabs as a <b>Browser Source</b>. Keep background transparent.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {widgets.map((widget) => (
                  <div
                    key={widget.id}
                    className="p-6 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between space-y-4 hover:border-indigo-300 transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-md border border-indigo-200">
                          {widget.recommendedDim}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-base text-slate-900">
                        {widget.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {widget.desc}
                      </p>
                    </div>

                    <div className="space-y-3 pt-2">
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                        <span className="text-xs font-mono text-slate-600 truncate">
                          {widget.url}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(widget.id, widget.url)}
                          className="p-1.5 rounded-md bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 shrink-0 shadow-xs"
                          title="Copy overlay URL"
                        >
                          {copiedKey === widget.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleTriggerTest(widget.id)}
                          disabled={testSent === widget.id}
                          className="flex-1 h-9 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors shadow-xs disabled:opacity-50"
                        >
                          {testSent === widget.id ? "Testing..." : "Send Test Alert"}
                        </button>
                        <Link
                          href={widget.url}
                          target="_blank"
                          className="h-9 px-3 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 flex items-center justify-center shadow-xs"
                          title="Open preview in new tab"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: GOALS MANAGER */}
          {activeTab === "GOALS" && (
            <div className="max-w-xl mx-auto rounded-xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs animate-fade-in">
              <div>
                <h2 className="text-lg font-display font-bold text-slate-900 flex items-center gap-2">
                  <Target className="w-5 h-5 text-indigo-600" />
                  <span>Live Stream Donation Goal</span>
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Customize the goal displayed on your public tip page and OBS Goal overlay.
                </p>
              </div>

              <form onSubmit={handleSaveGoal} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">
                    Goal Title
                  </label>
                  <input
                    type="text"
                    value={goalTitle}
                    onChange={(e) => setGoalTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-900 text-sm focus:border-indigo-600 focus:outline-none shadow-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">
                      Target Amount (₹)
                    </label>
                    <input
                      type="number"
                      value={goalTarget}
                      onChange={(e) => setGoalTarget(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-900 text-sm focus:border-indigo-600 focus:outline-none font-mono shadow-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">
                      Current Amount (₹)
                    </label>
                    <input
                      type="number"
                      value={goalCurrent}
                      onChange={(e) => setGoalCurrent(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-900 text-sm focus:border-indigo-600 focus:outline-none font-mono shadow-xs"
                    />
                  </div>
                </div>

                {/* Live Preview */}
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                  <div className="text-xs font-medium text-slate-500">Preview:</div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                    <span>{goalTitle}</span>
                    <span className="text-indigo-600 font-mono">
                      {Math.round((goalCurrent / goalTarget) * 100)}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full"
                      style={{ width: `${Math.min(100, Math.round((goalCurrent / goalTarget) * 100))}%` }}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-10 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs sm:text-sm font-semibold transition-colors shadow-xs"
                >
                  {goalSaved ? "Goal Saved Live!" : "Update Stream Goal"}
                </button>
              </form>
            </div>
          )}

          {/* TAB 5: SETTINGS */}
          {activeTab === "SETTINGS" && (
            <div className="max-w-xl mx-auto rounded-xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs animate-fade-in">
              <div>
                <h2 className="text-lg font-display font-bold text-slate-900 flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-indigo-600" />
                  <span>OBS Alert & TTS Preferences</span>
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Configure minimum thresholds, voice synthesis, and volume.
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">
                    Minimum Tip Amount to Trigger OBS Alert: ₹{minAlertAmount}
                  </label>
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

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">
                    Audio Chime Volume: {soundVolume}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={soundVolume}
                    onChange={(e) => setSoundVolume(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Volume2 className="w-4 h-4 text-indigo-600" />
                      <span>Hinglish Text-To-Speech (TTS)</span>
                    </div>
                    <div className="text-xs text-slate-500">
                      Reads tip donor name and message out loud on your stream
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={ttsEnabled}
                    onChange={(e) => setTtsEnabled(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-0 w-4 h-4 cursor-pointer"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSavedSettings(true);
                    setTimeout(() => setSavedSettings(false), 2000);
                  }}
                  className="w-full h-10 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs sm:text-sm font-semibold transition-colors shadow-xs"
                >
                  {savedSettings ? "Settings Saved!" : "Save Alert Settings"}
                </button>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
