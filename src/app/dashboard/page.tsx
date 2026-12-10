"use client";

import { useState, useEffect, type ElementType, type FormEvent } from "react";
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
  QrCodeIcon,
} from "@/components/ui/icons";
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import { StreamlyBrandLogo } from "@/components/brand/StreamlyBrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { HighlightSection } from "@/components/dashboard/HighlightSection";
import { ClipperSection } from "@/components/dashboard/ClipperSection";
import { ModerationSection } from "@/components/dashboard/ModerationSection";
import { TippingPreviewSection } from "@/components/dashboard/TippingPreviewSection";
import { AlertsSection } from "@/components/dashboard/AlertsSection";
import { ConnectionsSection } from "@/components/dashboard/ConnectionsSection";
import { useStreamlyStore } from "@/store";
import { listSelectableStudioProfiles } from "@/lib/creatorProfiles";
import { formatINR } from "@/lib/utils";

type TabId =
  | "OVERVIEW"
  | "MODERATION"
  | "CLIPPER"
  | "HIGHLIGHTS"
  | "TIP_PREVIEW"
  | "ALERTS"
  | "WIDGETS"
  | "GOALS"
  | "CONNECTIONS"
  | "SETTINGS";

export default function DashboardPage() {
  const { currentCreator, setCurrentCreator, switchCreatorProfile } = useStreamlyStore();
  const selectableProfiles = listSelectableStudioProfiles();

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
  const [goalTitle, setGoalTitle] = useState<string>(
    currentCreator?.goal?.title || "New 4K Dual PC Streaming Setup"
  );
  const [goalTarget, setGoalTarget] = useState<number>(
    currentCreator?.goal?.targetINR || 150000
  );
  const [goalCurrent, setGoalCurrent] = useState<number>(
    currentCreator?.goal?.currentINR || 0
  );
  const [goalSaved, setGoalSaved] = useState<boolean>(false);

  // Settings State
  const [creatorDisplayName, setCreatorDisplayName] = useState<string>(
    currentCreator?.displayName || "Aarav Verma"
  );
  const [creatorUpiVpa, setCreatorUpiVpa] = useState<string>(
    currentCreator?.upiId || "aarav@okhdfcbank"
  );
  const [autoClipEnabled, setAutoClipEnabled] = useState<boolean>(true);
  const [settingsSaved, setSettingsSaved] = useState<boolean>(false);

  const creatorSlug = currentCreator?.slug || "aarav";
  const creatorAvatar = currentCreator?.avatarUrl || "/images/avatars/rohan.jpg";

  useEffect(() => {
    if (!currentCreator) return;
    setCreatorDisplayName(currentCreator.displayName);
    setCreatorUpiVpa(currentCreator.upiId);
    if (currentCreator.goal) {
      setGoalTitle(currentCreator.goal.title);
      setGoalTarget(currentCreator.goal.targetINR);
      setGoalCurrent(currentCreator.goal.currentINR);
    }
  }, [currentCreator]);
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
      desc: "Monthly leaderboard ticker showcasing your top tippers in monochrome.",
      url: `${baseUrl}/overlay/leaderboard/${creatorSlug}`,
      recommendedDim: "650 x 160",
    },
  ];

  const handleCopy = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSaveGoal = async (e: FormEvent) => {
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

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    if (currentCreator) {
      setCurrentCreator({
        ...currentCreator,
        displayName: creatorDisplayName,
        upiId: creatorUpiVpa,
      });
    }
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2500);
  };

  // Single-responsibility 10-tab Studio Shell sidebar definition
  const sidebarTabs: { id: TabId; label: string; icon: ElementType }[] = [
    { id: "OVERVIEW", label: "Overview", icon: RadioIcon },
    { id: "MODERATION", label: "Chat Guard", icon: ShieldAlertIcon },
    { id: "CLIPPER", label: "Auto Clipper", icon: SmartphoneIcon },
    { id: "HIGHLIGHTS", label: "Highlights", icon: FilmIcon },
    { id: "TIP_PREVIEW", label: "Tip Preview", icon: QrCodeIcon },
    { id: "ALERTS", label: "Alerts", icon: BellIcon },
    { id: "WIDGETS", label: "Widgets", icon: LayersIcon },
    { id: "GOALS", label: "Goals", icon: TargetIcon },
    { id: "CONNECTIONS", label: "Connections", icon: LinkIcon },
    { id: "SETTINGS", label: "Settings", icon: SlidersIcon },
  ];

  const activeTabLabel =
    sidebarTabs.find((tab) => tab.id === activeTab)?.label || "Overview";

  // Real KPI calculations from live tips
  const totalDirectEarnings = tips.reduce((acc, tip) => acc + tip.amount, 0);
  const platformCutSaved = Math.round(totalDirectEarnings * 0.3);
  const uniqueSupporters = new Set(tips.map((tip) => tip.name)).size;

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#09090B] dark:text-white flex flex-col md:flex-row overflow-x-hidden font-sans">
      {/* Singular Sidebar Navigation Source */}
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen}>
        <SidebarBody className="justify-between gap-6 bg-[#FAFAFA] dark:bg-[#111113] border-r border-[#E4E4E7] dark:border-[#27272A]">
          <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
            {/* Top Brand Logo */}
            <Link
              href="/"
              className="flex items-center gap-3 py-2 px-1 mb-4 group"
              aria-label="Streamly Home"
            >
              <StreamlyBrandLogo size={28} showText={sidebarOpen} />
            </Link>

            {/* Dedicated Single-Responsibility Sidebar Tabs */}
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
                              ? "text-[#09090B] dark:text-white"
                              : "text-[#71717A] dark:text-[#A1A1AA] group-hover/sidebar:text-[#09090B] dark:group-hover/sidebar:text-white"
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
          <div className="border-t border-[#E4E4E7] dark:border-[#27272A] pt-4">
            <SidebarLink
              link={{
                label: `@${creatorSlug}`,
                href: `/creator/${creatorSlug}`,
                icon: (
                  <div className="relative w-7 h-7 rounded-full overflow-hidden border border-[#D4D4D8] dark:border-[#3F3F46] flex-shrink-0">
                    <Image
                      src={creatorAvatar}
                      alt={creatorDisplayName}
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
        <header className="border-b border-[#E4E4E7] dark:border-[#27272A] bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-md px-4 sm:px-8 py-3.5 flex items-center justify-between sticky top-0 z-40">
          {/* Left Breadcrumb Path */}
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-2 text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
              <li>
                <span className="font-display uppercase tracking-[0.14em] text-[11px]">
                  Studio
                </span>
              </li>
              <li aria-hidden="true" className="text-[#D4D4D8] dark:text-[#3F3F46]">
                /
              </li>
              <li>
                <span className="font-semibold text-[#09090B] dark:text-white">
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
              className="h-8 px-3 rounded-lg text-xs font-semibold text-[#09090B] dark:text-white bg-white dark:bg-[#18181B] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] border border-[#E4E4E7] dark:border-[#27272A] flex items-center gap-1.5 transition-colors"
            >
              <span>Public Tip Page</span>
              <ExternalLinkIcon className="w-3.5 h-3.5 text-[#71717A] dark:text-[#A1A1AA]" />
            </Link>

            <div className="flex items-center gap-2 pl-2 border-l border-[#E4E4E7] dark:border-[#27272A]">
              <div className="relative w-8 h-8 rounded-full overflow-hidden border border-[#D4D4D8] dark:border-[#3F3F46]">
                <Image
                  src={creatorAvatar}
                  alt={creatorDisplayName}
                  fill
                  className="object-cover"
                />
              </div>
              <span className="text-xs font-semibold text-[#09090B] dark:text-white hidden md:inline">
                {creatorDisplayName}
              </span>
            </div>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === "OVERVIEW" && (
            <div className="space-y-6">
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
                      className="p-5 rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] space-y-2.5"
                    >
                      <div className="flex items-center justify-between text-xs text-[#52525B] dark:text-[#A1A1AA] font-medium">
                        <span>{kpi.title}</span>
                        <Icon className="w-4 h-4 text-[#09090B] dark:text-white" />
                      </div>
                      <div className="text-2xl sm:text-3xl font-mono tabular-nums font-bold text-[#09090B] dark:text-white">
                        {kpi.value}
                      </div>
                      <div className="text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA] bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] w-fit px-2 py-0.5 rounded-md">
                        {kpi.badge}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Quick Navigation to Alerts Broadcast */}
              <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <h3 className="font-display uppercase tracking-[0.06em] text-sm text-[#09090B] dark:text-white">
                    OBS Alert Box Testing & Broadcasts
                  </h3>
                  <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                    Test live audio chimes and Hinglish TTS overlays directly connected to your active stream.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("ALERTS")}
                  className="h-9 px-4 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] font-semibold text-xs transition-colors flex items-center gap-2 shrink-0 cursor-pointer"
                >
                  <span>Open Alerts Manager</span>
                </button>
              </div>

              {/* Live Tips Ledger */}
              <div className="rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E4E4E7] dark:border-[#27272A]">
                  <div>
                    <h3 className="font-display uppercase tracking-[0.06em] text-sm text-[#09090B] dark:text-white">
                      Live Tips Feed & Bank Settlements
                    </h3>
                    <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] mt-0.5">
                      Every transaction is settled directly into your linked UPI bank account with ₹0 platform commission.
                    </p>
                  </div>
                  {tips.length > 0 && (
                    <button
                      type="button"
                      className="h-8 px-3 rounded-lg bg-white dark:bg-[#18181B] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] border border-[#E4E4E7] dark:border-[#27272A] text-xs font-semibold text-[#09090B] dark:text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      <DownloadIcon className="w-3.5 h-3.5 text-[#71717A] dark:text-[#A1A1AA]" />
                      <span>Export CSV</span>
                    </button>
                  )}
                </div>

                {tips.length === 0 ? (
                  /* Clean Functional Empty State */
                  <div className="py-12 text-center space-y-2">
                    <InboxIcon className="w-8 h-8 mx-auto text-[#71717A]" />
                    <div className="text-sm font-semibold text-[#09090B] dark:text-white">
                      No Live Tips Yet
                    </div>
                    <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] max-w-sm mx-auto">
                      When supporters tip via your public page or QR code, settlements land directly in your UPI account and will appear here in real time.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#E4E4E7] dark:border-[#27272A] text-[#71717A] uppercase font-medium tracking-wider text-[11px]">
                          <th className="pb-3">Ref ID</th>
                          <th className="pb-3">Supporter</th>
                          <th className="pb-3">Message</th>
                          <th className="pb-3">Amount</th>
                          <th className="pb-3">Time</th>
                          <th className="pb-3">Settlement</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F4F4F5] dark:divide-[#27272A]">
                        {tips.map((tip) => (
                          <tr
                            key={tip.id}
                            className="hover:bg-[#F4F4F5] dark:hover:bg-[#27272A]/60 transition-colors"
                          >
                            <td className="py-3.5 font-mono text-[#71717A]">
                              {tip.id}
                            </td>
                            <td className="py-3.5 font-semibold text-[#09090B] dark:text-white">
                              {tip.name}
                            </td>
                            <td className="py-3.5 text-[#52525B] dark:text-[#A1A1AA] max-w-xs truncate">
                              {tip.msg}
                            </td>
                            <td className="py-3.5 font-mono tabular-nums font-bold text-[#09090B] dark:text-white">
                              {formatINR(tip.amount)}
                            </td>
                            <td className="py-3.5 font-mono text-[#71717A]">
                              {tip.time}
                            </td>
                            <td className="py-3.5">
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#F4F4F5] dark:bg-[#27272A] text-[#09090B] dark:text-white border border-[#E4E4E7] dark:border-[#3F3F46]">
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

          {/* TAB 2: CHAT GUARD (MODERATION) */}
          {activeTab === "MODERATION" && (
            <div className="space-y-6">
              <ModerationSection />
            </div>
          )}

          {/* TAB 3: AUTO CLIPPER */}
          {activeTab === "CLIPPER" && (
            <div className="space-y-6">
              <ClipperSection />
            </div>
          )}

          {/* TAB 4: HIGHLIGHTS */}
          {activeTab === "HIGHLIGHTS" && (
            <div className="space-y-6">
              <HighlightSection />
            </div>
          )}

          {/* TAB 5: TIP PREVIEW */}
          {activeTab === "TIP_PREVIEW" && (
            <div className="space-y-6">
              <TippingPreviewSection
                config={{
                  creatorSlug,
                  creatorDisplayName,
                  creatorUpiVpa,
                  goalTitle,
                  goalTarget,
                  goalCurrent,
                }}
              />
            </div>
          )}

          {/* TAB 6: ALERTS */}
          {activeTab === "ALERTS" && (
            <div className="space-y-6">
              <AlertsSection creatorSlug={creatorSlug} />
            </div>
          )}

          {/* TAB 7: WIDGETS */}
          {activeTab === "WIDGETS" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display uppercase tracking-[0.06em] text-lg text-[#09090B] dark:text-white">
                  OBS Studio Browser Sources
                </h2>
                <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] mt-1">
                  Copy these URLs directly into OBS Studio or Streamlabs as a Browser Source. Overlay backgrounds remain 100% transparent.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {widgets.map((widget) => (
                  <div
                    key={widget.id}
                    className="p-6 rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] flex flex-col justify-between space-y-4 hover:border-[#D4D4D8] dark:hover:border-[#3F3F46] transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono tabular-nums font-semibold text-[#52525B] dark:text-[#A1A1AA] bg-[#F4F4F5] dark:bg-[#27272A] px-2.5 py-0.5 rounded-md border border-[#E4E4E7] dark:border-[#3F3F46]">
                          {widget.recommendedDim}
                        </span>
                      </div>
                      <h3 className="font-sans font-semibold text-base text-[#09090B] dark:text-white">
                        {widget.title}
                      </h3>
                      <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                        {widget.desc}
                      </p>
                    </div>

                    <div className="space-y-3 pt-2">
                      <div className="p-2.5 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A] flex items-center justify-between gap-2">
                        <span className="text-xs font-mono text-[#52525B] dark:text-[#A1A1AA] truncate">
                          {widget.url}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(widget.id, widget.url)}
                          className="p-1.5 rounded-md bg-white dark:bg-[#18181B] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] border border-[#E4E4E7] dark:border-[#27272A] text-[#09090B] dark:text-white shrink-0 cursor-pointer transition-colors"
                          title="Copy overlay URL"
                        >
                          {copiedKey === widget.id ? (
                            <CheckIcon className="w-3.5 h-3.5 text-[#09090B] dark:text-white" />
                          ) : (
                            <CopyIcon className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveTab("ALERTS")}
                          className="flex-1 h-9 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Configure Overlay
                        </button>
                        <Link
                          href={widget.url}
                          target="_blank"
                          className="h-9 px-3 rounded-lg bg-white dark:bg-[#18181B] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] border border-[#E4E4E7] dark:border-[#27272A] text-[#09090B] dark:text-white flex items-center justify-center transition-colors"
                          title="Open preview in new tab"
                        >
                          <ExternalLinkIcon className="w-3.5 h-3.5 text-[#71717A] dark:text-[#A1A1AA]" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 8: GOALS */}
          {activeTab === "GOALS" && (
            <div className="max-w-xl mx-auto rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-display uppercase tracking-[0.06em] text-base text-[#09090B] dark:text-white flex items-center gap-2">
                  <TargetIcon className="w-5 h-5 text-[#09090B] dark:text-white" />
                  <span>Live Stream Donation Goal</span>
                </h2>
                <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] mt-1">
                  Customize the target displayed on your public tip page and OBS Goal overlay.
                </p>
              </div>

              <form onSubmit={handleSaveGoal} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-medium text-[#71717A] mb-1.5 uppercase tracking-wider">
                    Goal Title
                  </label>
                  <input
                    type="text"
                    value={goalTitle}
                    onChange={(e) => setGoalTitle(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-white border border-[#E4E4E7] text-[#09090B] placeholder:text-[#71717A] focus:border-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:focus:border-white text-xs focus:outline-none transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-medium text-[#71717A] mb-1.5 uppercase tracking-wider">
                      Target Amount (₹)
                    </label>
                    <input
                      type="number"
                      value={goalTarget}
                      onChange={(e) => setGoalTarget(Number(e.target.value))}
                      className="w-full h-9 px-3 rounded-lg bg-white border border-[#E4E4E7] text-[#09090B] placeholder:text-[#71717A] focus:border-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:focus:border-white text-xs font-mono tabular-nums focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#71717A] mb-1.5 uppercase tracking-wider">
                      Current Amount (₹)
                    </label>
                    <input
                      type="number"
                      value={goalCurrent}
                      onChange={(e) => setGoalCurrent(Number(e.target.value))}
                      className="w-full h-9 px-3 rounded-lg bg-white border border-[#E4E4E7] text-[#09090B] placeholder:text-[#71717A] focus:border-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:focus:border-white text-xs font-mono tabular-nums focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Live Preview */}
                <div className="p-4 rounded-lg bg-[#FAFAFA] dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A] space-y-2">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                    Preview
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#09090B] dark:text-white">
                    <span>{goalTitle}</span>
                    <span className="text-[#09090B] dark:text-white font-mono tabular-nums">
                      {goalTarget > 0
                        ? `${Math.round((goalCurrent / goalTarget) * 100)}%`
                        : "0%"}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#E4E4E7] dark:bg-[#27272A] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#09090B] dark:bg-white rounded-full transition-all"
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
                  className="w-full h-9 px-4 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors cursor-pointer"
                >
                  {goalSaved ? "Goal Saved Live" : "Update Stream Goal"}
                </button>
              </form>
            </div>
          )}

          {/* TAB 9: CONNECTIONS */}
          {activeTab === "CONNECTIONS" && (
            <div className="space-y-6">
              <ConnectionsSection creatorSlug={creatorSlug} />
            </div>
          )}

          {/* TAB 10: SETTINGS */}
          {activeTab === "SETTINGS" && (
            <div className="max-w-xl mx-auto rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-display uppercase tracking-[0.06em] text-base text-[#09090B] dark:text-white flex items-center gap-2">
                  <SlidersIcon className="w-5 h-5 text-[#09090B] dark:text-white" />
                  <span>Creator Studio Profile & Settlement</span>
                </h2>
                <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] mt-1">
                  Manage your direct bank settlement UPI ID, display handle, and studio automations.
                </p>
              </div>

              <div className="space-y-2 pb-2">
                <label className="block text-[11px] font-medium text-[#71717A] uppercase tracking-wider">
                  Active Studio Profile
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectableProfiles.map((profile) => {
                    const isActive = profile.slug === creatorSlug;
                    return (
                      <button
                        key={profile.slug}
                        type="button"
                        onClick={() => switchCreatorProfile(profile.slug)}
                        className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                          isActive
                            ? "border-[#09090B] bg-[#F4F4F5] dark:border-white dark:bg-[#27272A]"
                            : "border-[#E4E4E7] bg-white hover:bg-[#FAFAFA] dark:border-[#27272A] dark:bg-[#09090B] dark:hover:bg-[#27272A]"
                        }`}
                      >
                        <div className="text-xs font-semibold text-[#09090B] dark:text-white">
                          {profile.displayName}
                        </div>
                        <div className="font-mono text-[11px] text-[#71717A] mt-0.5">
                          {profile.handle} · {profile.upiId}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleSaveSettings} className="space-y-5">
                <div>
                  <label className="block text-[11px] font-medium text-[#71717A] mb-1.5 uppercase tracking-wider">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={creatorDisplayName}
                    onChange={(e) => setCreatorDisplayName(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-white border border-[#E4E4E7] text-[#09090B] placeholder:text-[#71717A] focus:border-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:focus:border-white text-xs focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#71717A] mb-1.5 uppercase tracking-wider">
                    Direct Bank Settlement UPI VPA
                  </label>
                  <input
                    type="text"
                    value={creatorUpiVpa}
                    onChange={(e) => setCreatorUpiVpa(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-white border border-[#E4E4E7] text-[#09090B] placeholder:text-[#71717A] focus:border-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:focus:border-white text-xs font-mono focus:outline-none transition-colors"
                  />
                  <span className="text-[11px] text-[#71717A] mt-1 block">
                    100% of viewer tips settle directly into this account with ₹0 platform commission.
                  </span>
                </div>

                <div className="flex items-center justify-between pt-4">
                  <div className="space-y-0.5">
                    <div className="text-xs font-semibold text-[#09090B] dark:text-white">
                      Automatic AI Highlight Clipping
                    </div>
                    <div className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                      Extract high-velocity chat moments automatically during live streams
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoClipEnabled}
                    onChange={(e) => setAutoClipEnabled(e.target.checked)}
                    className="rounded border-[#D4D4D8] dark:border-[#3F3F46] accent-[#09090B] dark:accent-white focus:ring-0 w-4 h-4 cursor-pointer"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-9 px-4 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors cursor-pointer"
                >
                  {settingsSaved ? "Settings Saved Live" : "Save Profile Settings"}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
