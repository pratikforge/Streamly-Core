"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { StreamlyBrandLogo } from "@/components/brand/StreamlyBrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { ArrowRightIcon, SettingsIcon, MenuIcon, XIcon } from "@/components/ui/icons";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("Home");

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "#hero" },
    { name: "Features", href: "#features" },
    { name: "For Creators", href: "#creators" },
    { name: "Pricing", href: "#pricing" },
    { name: "Integrations", href: "#integrations" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        isScrolled
          ? "bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-md border-b border-[#E4E4E7] dark:border-[#27272A] py-3"
          : "bg-white/80 dark:bg-[#09090B]/80 backdrop-blur-sm py-4 border-b border-[#E4E4E7]/60 dark:border-[#27272A]/60"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <StreamlyBrandLogo size={28} showText />
          </Link>

          {/* Center Navigation Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = activeNav === link.name;
              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setActiveNav(link.name)}
                  className={`font-sans text-xs font-medium transition-colors relative py-1 ${
                    isActive
                      ? "text-[#09090B] dark:text-white font-semibold"
                      : "text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white"
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-px bg-[#09090B] dark:bg-white" />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="hidden sm:flex items-center gap-2.5">
            <ThemeToggle />

            <Link
              href="/dashboard"
              className="h-9 w-9 rounded-lg border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] flex items-center justify-center transition-colors"
              title="Dashboard Settings"
              aria-label="Settings"
            >
              <SettingsIcon className="w-4 h-4" />
            </Link>

            <Link
              href="/login"
              className="h-9 px-3.5 rounded-lg border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B] text-[#09090B] dark:text-white hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] text-xs font-semibold inline-flex items-center transition-colors"
            >
              Sign In
            </Link>

            <Link
              href="/dashboard"
              className="h-9 px-4 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>Get Started</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex sm:hidden items-center gap-2">
            <ThemeToggle />
            <Link
              href="/dashboard"
              className="h-8 px-3 rounded-lg bg-[#09090B] text-white dark:bg-white dark:text-[#09090B] text-xs font-semibold inline-flex items-center gap-1"
            >
              <span>Studio</span>
              <ArrowRightIcon className="w-3 h-3" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="h-8 w-8 rounded-lg border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B] text-[#09090B] dark:text-white flex items-center justify-center cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <XIcon className="w-4 h-4" /> : <MenuIcon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-3 pt-3 pb-4 border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#111113] rounded-xl p-4 space-y-2">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => {
                  setActiveNav(link.name);
                  setMobileMenuOpen(false);
                }}
                className="block px-3 py-2 rounded-lg font-sans text-sm font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white hover:bg-[#F4F4F5] dark:hover:bg-[#18181B] transition-colors"
              >
                {link.name}
              </a>
            ))}
            <div className="pt-2 border-t border-[#E4E4E7] dark:border-[#27272A] flex items-center gap-2">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 h-9 rounded-lg border border-[#E4E4E7] dark:border-[#27272A] text-xs font-semibold flex items-center justify-center text-[#09090B] dark:text-white"
              >
                Sign In
              </Link>
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 h-9 rounded-lg bg-[#09090B] text-white dark:bg-white dark:text-[#09090B] text-xs font-semibold flex items-center justify-center"
              >
                Open Studio
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
