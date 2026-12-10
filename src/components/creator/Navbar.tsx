"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CheckCircleIcon, PlayIcon } from "@/components/ui/icons";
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

  const resolvedTab = (() => {
    if (explicitActiveTab) return explicitActiveTab;
    if (pathname?.includes(`/creator/${creatorSlug}/about`)) return "About";
    if (pathname?.includes(`/creator/${creatorSlug}`)) return "Support";
    if (pathname === "/") return "Home";
    return "Support";
  })();

  const [activeTab, setActiveTab] = useState<"Home" | "About" | "Support">(resolvedTab);

  useEffect(() => {
    setActiveTab(resolvedTab);
  }, [resolvedTab, pathname]);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "About", href: `/creator/${creatorSlug}/about` },
    { name: "Support", href: `/creator/${creatorSlug}` },
  ] as const;

  const handleTabClick = (tabName: "Home" | "About" | "Support") => {
    if (typeof performance !== "undefined") {
      performance.mark(`nav-click-${tabName.toLowerCase()}`);
    }
    setActiveTab(tabName);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white dark:bg-[#09090B] border-b border-[#E4E4E7] dark:border-[#27272A] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left: Brand / Creator Identity */}
        <Link href={`/creator/${creatorSlug}`} className="flex items-center gap-2.5 group">
          <svg
            className="w-6 h-6 text-[#09090B] dark:text-white shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <polygon points="12,2 21,7 12,12 3,7" fill="currentColor" opacity="0.9" />
            <polygon points="3,7 12,12 12,22 3,17" fill="currentColor" opacity="0.6" />
            <polygon points="21,7 12,12 12,22 21,17" fill="currentColor" opacity="0.35" />
          </svg>
          <div className="flex items-center gap-1.5">
            <span className="font-display text-sm sm:text-base uppercase tracking-[0.14em] text-[#09090B] dark:text-white">
              {creatorName}
            </span>
            <CheckCircleIcon className="w-4 h-4 text-[#09090B] dark:text-white" />
          </div>
        </Link>

        {/* Center: Minimal Navigation Tabs (Desktop) */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-sans">
          {navLinks.map((tab) => {
            const isActive = activeTab === tab.name;
            return (
              <Link
                key={tab.name}
                href={tab.href}
                prefetch={true}
                onClick={() => handleTabClick(tab.name)}
                className={`relative py-5 font-medium transition-colors ${
                  isActive
                    ? "text-[#09090B] dark:text-white font-semibold"
                    : "text-[#52525B] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white"
                }`}
              >
                <span>{tab.name}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#09090B] dark:bg-white" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Watch Live & Theme Toggle */}
        <div className="flex items-center gap-3">
          <a
            href={`https://youtube.com/@${creatorSlug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors"
          >
            <PlayIcon className="w-3 h-3" />
            <span>Watch Live</span>
          </a>

          <ThemeToggle />
        </div>
      </div>

      {/* Mobile Navigation Tabs Bar */}
      <div className="flex md:hidden items-center justify-around border-t border-[#E4E4E7] dark:border-[#27272A] px-4 py-2 bg-white dark:bg-[#09090B]">
        {navLinks.map((tab) => {
          const isActive = activeTab === tab.name;
          return (
            <Link
              key={tab.name}
              href={tab.href}
              prefetch={true}
              onClick={() => handleTabClick(tab.name)}
              className={`py-1.5 px-3 text-xs font-medium rounded-md transition-colors ${
                isActive
                  ? "bg-[#09090B] text-white dark:bg-white dark:text-[#09090B] font-semibold"
                  : "text-[#52525B] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white"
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
