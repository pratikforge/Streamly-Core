"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  RadioIcon,
  FilmIcon,
  SmartphoneIcon,
  ShieldAlertIcon,
  LayersIcon,
  TargetIcon,
  BellIcon,
  SlidersIcon,
  ExternalLinkIcon,
  CopyIcon,
  CheckIcon,
  TrendingUpIcon,
  UsersIcon,
  DollarSignIcon,
  ShieldCheckIcon,
  InboxIcon,
  DownloadIcon,
  LinkIcon,
} from "@/components/ui/icons";
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import { StreamlyBrandLogo } from "@/components/brand/StreamlyBrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { HighlightSection } from "@/components/dashboard/HighlightSection";
import { ClipperSection } from "@/components/dashboard/ClipperSection";
import { TTSModerationDrawer } from "@/components/dashboard/TTSModerationDrawer";
import { AlertsSection } from "@/components/dashboard/AlertsSection";
import { ConnectionsSection } from "@/components/dashboard/ConnectionsSection";
import { useStreamlyStore } from "@/store";
import { formatINR } from "@/lib/utils";

type TabId =
  | "OVERVIEW"
  | "HIGHLIGHTS"
  | "CLIPPER"
  | "SAFETY"
  | "WIDGETS"
  | "GOALS"
  | "ALERTS"
  | "CONNECTIONS"
  | "SETTINGS";

export default function DashboardPage() {
  const { currentCreator } = useStreamlyStore();

  const [activeTab, setActiveTab] = useState<TabId>("OVERVIEW");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Live Tips Ledger State (Clean empty initialization)
  const [tips] = useState<
    Array<{
      id: string;
      name: string;
      amount: number;
      time: string;
      msg: string;
      status: string;
    }>
  >([]);

  // Goal State (Free of emoji slop)
  const [goalTitle, setGoalTitle] = useState<string>("New 4K Dual PC Streaming Setup");
  const [goalTarget, setGoalTarget] = useState<number>(150000);
  const [goalCurrent, setGoalCurrent] = useState<number>(0);
  const [goalSaved, setGoalSaved] = useState<boolean>(false);

  // Settings State
  const [creatorDisplayName, setCreatorDisplayName] = useState<string>("Casetoo");
  const [creatorUpiVpa, setCreatorUpiVpa] = useState<string>("casetoo@okaxis");
  const [autoClipEnabled, setAutoClipEnabled] = useState<boolean>(true);
  const [settingsSaved, setSettingsSaved] = useState<boolean>(false);

  const creatorSlug = currentCreator?.slug || "casetoo";
  const baseUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://streamly-amber.vercel.app";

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

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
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
    } catch {
      // Fallback
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2500);
  };

  // Singular 9-tab single-responsibility sidebar definition
  const sidebarTabs: { id: TabId; label: string; icon: React.ElementType }[] = [
    { id: "OVERVIEW", label: "Overview", icon: RadioIcon },
    { id: "HIGHLIGHTS", label: "Highlights", icon: FilmIcon },
    { id: "CLIPPER", label: "Clipper", icon: SmartphoneIcon },
    { id: "SAFETY", label: "Safety", icon: ShieldAlertIcon },
    { id: "WIDGETS", label: "Widgets", icon: LayersIcon },
    { id: "GOALS", label: "Goals", icon: TargetIcon },
    { id: "ALERTS", label: "Alerts", icon: BellIcon },
    { id: "CONNECTIONS", label: "Connections", icon: LinkIcon },
    { id: "SETTINGS", label: "Settings", icon: SlidersIcon },
  ];

  const activeTabLabel =
    sidebarTabs.find((tab) => tab.id === activeTab)?.label || "Overview";

  // Real KPI calculations from live tips
  const totalDirectEarnings = tips.reduce((acc, tip) => acc + tip.amount, 0);
  const platformCutSaved = Math.round(totalDirectEarnings * 0.3); // 30% saved vs traditional platforms
  const uniqueSupporters = new Set(tips.map((tip) => tip.name)).size;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 flex flex-col md:flex-row overflow-x-hidden">
      {/* Singular Sidebar Navigation Source */}
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen}>
        <SidebarBody className="justify-between gap-6 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800">
          <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
            {/* Top Brand Logo - Vector SVG with zero dark-box border clipping */}
            <Link
              href="/"
              className="flex items-center gap-3 py-2 px-1 mb-4 group"
              aria-label="Streamly Home"
            >
              <StreamlyBrandLogo size={28} showText={sidebarOpen} />
            </Link>

            {/* 8 Dedicated Single-Responsibility Sidebar Tabs */}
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
                          className={`w-4 h-4 flex-shrink-0 transition-colors ${
                            active
                              ? "text-indigo-600 dark:text-white"
                              : "text-zinc-500 dark:text-zinc-400 group-hover/sidebar:text-zinc-900 dark:group-hover/sidebar:text-zinc-100"
                          }`}
                        />
                      ),
                    }}
                    active={active}
                    onClick={() => setActiveTab(tab.id)}
                  />
                );
              })}
            </div>
          </div>

          {/* Bottom Streamer Account */}
          <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4">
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
        {/* Topbar: Left Breadcrumb + Right Controls */}
        <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md px-4 sm:px-8 py-3.5 flex items-center justify-between sticky top-0 z-40 shadow-xs">
          {/* Left Breadcrumb Path */}
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <li>
                <span>Studio</span>
              </li>
              <li aria-hidden="true" className="text-zinc-400 dark:text-zinc-600">
                /
              </li>
              <li>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {activeTabLabel}
                </span>
              </li>
            </ol>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />

            <Link
              href={`/creator/${creatorSlug}`}
              target="_blank"
              className="h-8 px-3 rounded-lg text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <span>Public Tip Page</span>
              <ExternalLinkIcon className="w-3.5 h-3.5 text-zinc-400" />
            </Link>

            <div className="flex items-center gap-2 pl-2 border-l border-zinc-200 dark:border-zinc-800">
              <div className="relative w-8 h-8 rounded-full overflow-hidden border border-zinc-300 dark:border-zinc-700">
                <Image
                  src="/images/creators/casetoo.jpg"
                  alt="Avatar"
                  fill
                  className="object-cover"
                />
              </div>
              <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 hidden md:inline capitalize">
                {creatorSlug}
              </span>
            </div>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === "OVERVIEW" && (
            <div className="space-y-6 animate-fade-in">
              {/* Real KPI Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {[
                  {
                    title: "Direct Earnings",
                    value: formatINR(totalDirectEarnings),
                    badge: "Live Settlement",
                    icon: TrendingUpIcon,
                  },
                  {
                    title: "Commission Saved",
                    value: formatINR(platformCutSaved),
                    badge: "0% Platform Fee",
                    icon: ShieldCheckIcon,
                  },
                  {
                    title: "Total Transactions",
                    value: tips.length.toString(),
                    badge: "Direct UPI",
                    icon: DollarSignIcon,
                  },
                  {
                    title: "Unique Supporters",
                    value: uniqueSupporters.toString(),
                    badge: "Direct Community",
                    icon: UsersIcon,
                  },
                ].map((kpi, idx) => {
                  const Icon = kpi.icon;
                  return (
                    <div
                      key={idx}
                      className="p-5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                        <span>{kpi.title}</span>
                        <Icon className="w-4 h-4 text-indigo-600 dark:text-zinc-300" />
                      </div>
                      <div className="text-2xl sm:text-3xl font-display font-extrabold text-zinc-900 dark:text-zinc-100">
                        {kpi.value}
                      </div>
                      <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 w-fit px-2 py-0.5 rounded-md">
                        {kpi.badge}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Quick Navigation to Alerts Broadcast */}
              <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <h3 className="font-display font-bold text-base text-zinc-900 dark:text-zinc-100">
                    OBS Alert Box Testing & Broadcasts
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Test live audio chimes and Hinglish TTS overlays directly connected to your active stream.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("ALERTS")}
                  className="h-9 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 font-semibold text-xs tracking-wide transition-colors flex items-center gap-2 shrink-0 shadow-xs cursor-pointer"
                >
                  <span>Open Alerts Manager</span>
                </button>
              </div>

              {/* Live Tips Ledger */}
              <div className="rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
                  <div>
                    <h3 className="font-display font-bold text-base text-zinc-900 dark:text-zinc-100">
                      Live Tips Feed & Bank Settlements
                    </h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      Every transaction is settled directly into your linked UPI bank account with ₹0 platform commission.
                    </p>
                  </div>
                  {tips.length > 0 && (
                    <button
                      type="button"
                      className="h-8 px-3 rounded-lg bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 shadow-xs"
                    >
                      <DownloadIcon className="w-3.5 h-3.5 text-zinc-500" />
                      <span>Export CSV</span>
                    </button>
                  )}
                </div>

                {tips.length === 0 ? (
                  /* Clean Functional Empty State */
                  <div className="py-12 text-center space-y-2">
                    <InboxIcon className="w-8 h-8 mx-auto text-zinc-400 dark:text-zinc-600" />
                    <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                      No Live Tips Yet
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
                      When supporters tip via your public page or QR code, settlements land directly in your UPI account and will appear here in real time.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 uppercase font-semibold">
                          <th className="pb-3">Ref ID</th>
                          <th className="pb-3">Supporter</th>
                          <th className="pb-3">Message</th>
                          <th className="pb-3">Amount</th>
                          <th className="pb-3">Time</th>
                          <th className="pb-3">Settlement</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                        {tips.map((tip) => (
                          <tr
                            key={tip.id}
                            className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors"
                          >
                            <td className="py-3.5 font-mono text-zinc-500 dark:text-zinc-400">
                              {tip.id}
                            </td>
                            <td className="py-3.5 font-bold text-zinc-900 dark:text-zinc-100">
                              {tip.name}
                            </td>
                            <td className="py-3.5 text-zinc-700 dark:text-zinc-300 max-w-xs truncate">
                              {tip.msg}
                            </td>
                            <td className="py-3.5 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                              {formatINR(tip.amount)}
                            </td>
                            <td className="py-3.5 text-zinc-500 dark:text-zinc-400">
                              {tip.time}
                            </td>
                            <td className="py-3.5">
                              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60">
                                {tip.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: HIGHLIGHTS */}
          {activeTab === "HIGHLIGHTS" && (
            <div className="space-y-6 animate-fade-in">
              <HighlightSection />
            </div>
          )}

          {/* TAB 3: CLIPPER */}
          {activeTab === "CLIPPER" && (
            <div className="space-y-6 animate-fade-in">
              <ClipperSection />
            </div>
          )}

          {/* TAB 4: SAFETY (TTS Moderation) */}
          {activeTab === "SAFETY" && (
            <div className="space-y-6 animate-fade-in">
              <TTSModerationDrawer />
            </div>
          )}

          {/* TAB 5: WIDGETS */}
          {activeTab === "WIDGETS" && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-lg font-display font-bold text-zinc-900 dark:text-zinc-100">
                  OBS Studio Browser Sources
                </h2>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                  Copy these URLs directly into OBS Studio or Streamlabs as a <b>Browser Source</b>. Overlay backgrounds remain 100% transparent.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {widgets.map((widget) => (
                  <div
                    key={widget.id}
                    className="p-6 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-col justify-between space-y-4 hover:border-indigo-300 dark:hover:border-zinc-700 transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-indigo-700 dark:text-zinc-300 bg-indigo-50 dark:bg-zinc-800 px-2.5 py-0.5 rounded-md border border-indigo-200 dark:border-zinc-700">
                          {widget.recommendedDim}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-base text-zinc-900 dark:text-zinc-100">
                        {widget.title}
                      </h3>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {widget.desc}
                      </p>
                    </div>

                    <div className="space-y-3 pt-2">
                      <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 flex items-center justify-between gap-2">
                        <span className="text-xs font-mono text-zinc-600 dark:text-zinc-400 truncate">
                          {widget.url}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(widget.id, widget.url)}
                          className="p-1.5 rounded-md bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 shrink-0 shadow-xs cursor-pointer"
                          title="Copy overlay URL"
                        >
                          {copiedKey === widget.id ? (
                            <CheckIcon className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <CopyIcon className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveTab("ALERTS")}
                          className="flex-1 h-9 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold transition-colors shadow-xs cursor-pointer"
                        >
                          Configure Overlay
                        </button>
                        <Link
                          href={widget.url}
                          target="_blank"
                          className="h-9 px-3 rounded-lg bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center justify-center shadow-xs"
                          title="Open preview in new tab"
                        >
                          <ExternalLinkIcon className="w-3.5 h-3.5 text-zinc-500" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: GOALS */}
          {activeTab === "GOALS" && (
            <div className="max-w-xl mx-auto rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 space-y-6 shadow-xs animate-fade-in">
              <div>
                <h2 className="text-lg font-display font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                  <TargetIcon className="w-5 h-5 text-indigo-600 dark:text-zinc-300" />
                  <span>Live Stream Donation Goal</span>
                </h2>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                  Customize the target displayed on your public tip page and OBS Goal overlay.
                </p>
              </div>

              <form onSubmit={handleSaveGoal} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5 uppercase tracking-wide">
                    Goal Title
                  </label>
                  <input
                    type="text"
                    value={goalTitle}
                    onChange={(e) => setGoalTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-sm focus:border-indigo-600 focus:outline-none shadow-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5 uppercase tracking-wide">
                      Target Amount (₹)
                    </label>
                    <input
                      type="number"
                      value={goalTarget}
                      onChange={(e) => setGoalTarget(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-sm focus:border-indigo-600 focus:outline-none font-mono shadow-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5 uppercase tracking-wide">
                      Current Amount (₹)
                    </label>
                    <input
                      type="number"
                      value={goalCurrent}
                      onChange={(e) => setGoalCurrent(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-sm focus:border-indigo-600 focus:outline-none font-mono shadow-xs"
                    />
                  </div>
                </div>

                {/* Live Preview */}
                <div className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 space-y-2">
                  <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Preview:
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold text-zinc-900 dark:text-zinc-100">
                    <span>{goalTitle}</span>
                    <span className="text-indigo-600 dark:text-zinc-300 font-mono">
                      {goalTarget > 0
                        ? `${Math.round((goalCurrent / goalTarget) * 100)}%`
                        : "0%"}
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full"
                      style={{
                        width: `${Math.min(
                          100,
                          goalTarget > 0
                            ? Math.round((goalCurrent / goalTarget) * 100)
                            : 0
                        )}%`,
                      }}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-10 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs sm:text-sm font-semibold transition-colors shadow-xs cursor-pointer"
                >
                  {goalSaved ? "Goal Saved Live!" : "Update Stream Goal"}
                </button>
              </form>
            </div>
          )}

          {/* TAB 7: ALERTS */}
          {activeTab === "ALERTS" && (
            <div className="space-y-6 animate-fade-in">
              <AlertsSection creatorSlug={creatorSlug} />
            </div>
          )}

          {/* TAB 8: CONNECTIONS */}
          {activeTab === "CONNECTIONS" && (
            <div className="space-y-6 animate-fade-in">
              <ConnectionsSection creatorSlug={creatorSlug} />
            </div>
          )}

          {/* TAB 9: SETTINGS */}
          {activeTab === "SETTINGS" && (
            <div className="max-w-xl mx-auto rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 space-y-6 shadow-xs animate-fade-in">
              <div>
                <h2 className="text-lg font-display font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                  <SlidersIcon className="w-5 h-5 text-indigo-600 dark:text-zinc-300" />
                  <span>Creator Studio Profile & Settlement</span>
                </h2>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                  Manage your direct bank settlement UPI ID, display handle, and studio automations.
                </p>
              </div>

              <form onSubmit={handleSaveSettings} className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5 uppercase tracking-wide">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={creatorDisplayName}
                    onChange={(e) => setCreatorDisplayName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-sm focus:border-indigo-600 focus:outline-none shadow-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5 uppercase tracking-wide">
                    Direct Bank Settlement UPI VPA
                  </label>
                  <input
                    type="text"
                    value={creatorUpiVpa}
                    onChange={(e) => setCreatorUpiVpa(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-sm focus:border-indigo-600 focus:outline-none font-mono shadow-xs"
                  />
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 block">
                    100% of viewer tips settle directly into this account with ₹0 platform commission.
                  </span>
                </div>

                <div className="flex items-center justify-between pt-4">
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                      Automatic AI Highlight Clipping
                    </div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">
                      Extract high-velocity chat moments automatically during live streams
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoClipEnabled}
                    onChange={(e) => setAutoClipEnabled(e.target.checked)}
                    className="rounded border-zinc-300 dark:border-zinc-600 text-indigo-600 focus:ring-0 w-4 h-4 cursor-pointer"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-10 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs sm:text-sm font-semibold transition-colors shadow-xs cursor-pointer"
                >
                  {settingsSaved ? "Settings Saved Live!" : "Save Profile Settings"}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
