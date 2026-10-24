"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CheckCircleIcon, PlayIcon, FlameIcon } from "@/components/ui/icons";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export interface NavbarProps {
  creatorName?: string;
  creatorSlug?: string;
  activeTab?: "Home" | "About" | "Support";
}

export function Navbar({
  creatorName = "Creator",
  creatorSlug = "casetoo",
  activeTab: explicitActiveTab,
}: NavbarProps) {
  const pathname = usePathname();

  // Dynamically resolve active tab from URL path
  const resolvedTab = (() => {
    if (explicitActiveTab) return explicitActiveTab;
    if (pathname?.includes(`/creator/${creatorSlug}/about`)) return "About";
    if (pathname?.includes(`/creator/${creatorSlug}`)) return "Support";
    if (pathname === "/") return "Home";
    return "Support";
  })();

  const [activeTab, setActiveTab] = useState<"Home" | "About" | "Support">(resolvedTab);

  // Sync with browser pathname changes
  useEffect(() => {
    setActiveTab(resolvedTab);
  }, [resolvedTab, pathname]);

  const navLinks = [
    { name: "Home", href: `/` },
    { name: "About", href: `/creator/${creatorSlug}/about` },
    { name: "Support", href: `/creator/${creatorSlug}` },
  ] as const;

  const handleTabClick = (tabName: "Home" | "About" | "Support") => {
    if (typeof performance !== "undefined") {
      performance.mark(`nav-click-${tabName.toLowerCase()}`);
      console.log(`[Streamly Nav] Clicked ${tabName} at ${performance.now().toFixed(1)}ms`);
    }
    setActiveTab(tabName);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left: Brand / Creator Identity */}
        <div className="flex items-center gap-3">
          <Link href={`/creator/${creatorSlug}`} className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-zinc-900 dark:bg-zinc-100 flex items-center justify-center transition-transform group-hover:scale-105">
              <FlameIcon className="w-5 h-5 text-white dark:text-zinc-900" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-display font-extrabold text-lg tracking-tight text-zinc-900 dark:text-white transition-colors">
                {creatorName}
              </span>
              <CheckCircleIcon className="w-4 h-4 text-indigo-600 dark:text-zinc-300" />
            </div>
          </Link>
        </div>

        {/* Center: Minimal Navigation Tabs (Desktop) */}
        <nav className="hidden md:flex items-center gap-8 text-sm">
          {navLinks.map((tab) => {
            const isActive = activeTab === tab.name;
            return (
              <Link
                key={tab.name}
                href={tab.href}
                prefetch={true}
                onClick={() => handleTabClick(tab.name)}
                className={`relative py-5 font-medium transition-all duration-200 ${
                  isActive
                    ? "text-zinc-900 dark:text-white font-semibold"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                <span className="relative z-10">{tab.name}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-900 dark:bg-zinc-100 rounded-full transition-all duration-300 ease-out" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Watch Live & Theme Toggle */}
        <div className="flex items-center gap-3">
          <a
            href="https://youtube.com/@casetoo"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-bold transition-all shadow-xs"
          >
            <PlayIcon className="w-3 h-3" />
            <span>Watch Live</span>
          </a>

          <ThemeToggle />
        </div>
      </div>

      {/* Mobile Navigation Tabs Bar */}
      <div className="flex md:hidden items-center justify-around border-t border-zinc-100 dark:border-zinc-800 px-4 py-2 bg-white/95 dark:bg-zinc-900/95">
        {navLinks.map((tab) => {
          const isActive = activeTab === tab.name;
          return (
            <Link
              key={tab.name}
              href={tab.href}
              prefetch={true}
              onClick={() => handleTabClick(tab.name)}
              className={`relative py-1.5 px-3 text-xs font-medium rounded-lg transition-all ${
                isActive
                  ? "text-zinc-900 dark:text-white bg-zinc-100 dark:bg-zinc-800 font-bold"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              <span>{tab.name}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}

export default Navbar;
