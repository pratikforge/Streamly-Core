"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { StreamlyBrandLogo } from "@/components/brand/StreamlyBrandLogo";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/icons";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setTimeout(() => setSubscribed(false), 3000);
      setEmail("");
    }
  };

  return (
    <footer className="bg-[#FAFAFA] dark:bg-[#111113] border-t border-[#E4E4E7] dark:border-[#27272A] pt-16 pb-12 text-[#52525B] dark:text-[#A1A1AA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-[#E4E4E7] dark:border-[#27272A]">
          {/* Col 1: Brand Info */}
          <div className="lg:col-span-3 space-y-4">
            <Link href="/" className="inline-flex items-center">
              <StreamlyBrandLogo size={26} showText />
            </Link>
            <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA]">
              Stream. Support. Grow. Direct UPI tipping and creator infrastructure.
            </p>
          </div>

          {/* Col 2: Product */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-display text-[11px] uppercase tracking-[0.08em] text-[#09090B] dark:text-white">
              Product
            </h4>
            <ul className="space-y-2 font-sans text-xs">
              <li>
                <a href="#features" className="hover:text-[#09090B] dark:hover:text-white transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="#creators" className="hover:text-[#09090B] dark:hover:text-white transition-colors">
                  For Creators
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-[#09090B] dark:hover:text-white transition-colors">
                  Pricing
                </a>
              </li>
              <li>
                <a href="#integrations" className="hover:text-[#09090B] dark:hover:text-white transition-colors">
                  Integrations
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Resources */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-display text-[11px] uppercase tracking-[0.08em] text-[#09090B] dark:text-white">
              Resources
            </h4>
            <ul className="space-y-2 font-sans text-xs">
              <li>
                <Link href="/about" className="hover:text-[#09090B] dark:hover:text-white transition-colors">
                  Architecture
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#09090B] dark:hover:text-white transition-colors">
                  Creator Studio
                </Link>
              </li>
              <li>
                <Link href="/clip" className="hover:text-[#09090B] dark:hover:text-white transition-colors">
                  Clip Studio
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#09090B] dark:hover:text-white transition-colors">
                  Studio Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Company */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-display text-[11px] uppercase tracking-[0.08em] text-[#09090B] dark:text-white">
              Company
            </h4>
            <ul className="space-y-2 font-sans text-xs">
              <li>
                <Link href="/about" className="hover:text-[#09090B] dark:hover:text-white transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#09090B] dark:hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#09090B] dark:hover:text-white transition-colors">
                  Security
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#09090B] dark:hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: Stay Updated */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="font-display text-[11px] uppercase tracking-[0.08em] text-[#09090B] dark:text-white">
              Release Notes
            </h4>
            <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA]">
              Receive product updates and OBS plugin releases.
            </p>

            <form onSubmit={handleSubscribe} className="relative flex items-center">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="creator@domain.com"
                className="w-full h-9 pl-3 pr-10 rounded-lg bg-white dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A] text-xs text-[#09090B] dark:text-white placeholder:text-[#71717A] focus:outline-none focus:border-[#09090B] dark:focus:border-white transition-colors"
              />
              <button
                type="submit"
                className="absolute right-1 w-7 h-7 rounded-md bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Subscribe"
              >
                {subscribed ? (
                  <CheckIcon className="w-3.5 h-3.5" />
                ) : (
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#71717A]">
          <div className="font-mono text-[11px]">
            STREAMLY // DIRECT CREATOR INFRASTRUCTURE
          </div>
          <div className="font-sans">
            © {new Date().getFullYear()} Streamly. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
