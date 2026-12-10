"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheckIcon, ArrowRightIcon, LockIcon, MailIcon } from "@/components/ui/icons";
import { StreamlyBrandLogo } from "@/components/brand/StreamlyBrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { CreatorLoginSchema } from "@/schemas/tipping";
import { useStreamlyStore } from "@/store";
import { listSelectableStudioProfiles } from "@/lib/creatorProfiles";

export default function LoginPage() {
  const router = useRouter();
  const { switchCreatorProfile } = useStreamlyStore();
  const studioProfiles = listSelectableStudioProfiles();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [platform, setPlatform] = useState<"YOUTUBE" | "TWITCH" | "KICK">("YOUTUBE");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const validation = CreatorLoginSchema.safeParse({ email, password, platform });
    if (!validation.success) {
      setError(validation.error.errors[0].message);
      setLoading(false);
      return;
    }

    setTimeout(() => {
      setLoading(false);
      router.push("/dashboard");
    }, 400);
  };

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 bg-white dark:bg-[#09090B] text-[#09090B] dark:text-white">
      <div className="fixed top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md rounded-xl bg-[#FAFAFA] dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-8">
        <div className="text-center mb-8 space-y-3">
          <Link href="/" className="inline-flex items-center justify-center">
            <StreamlyBrandLogo size={32} showText />
          </Link>
          <h1 className="font-display text-xl uppercase tracking-[0.06em] text-[#09090B] dark:text-white pt-2">
            CREATOR STUDIO LOGIN
          </h1>
          <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA]">
            Access your direct UPI tipping dashboard, OBS widgets, and revenue ledger
          </p>
        </div>

        {/* Platform Selector Tabs */}
        <div className="grid grid-cols-3 gap-1.5 mb-6 p-1 rounded-lg bg-white dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A]">
          {(["YOUTUBE", "TWITCH", "KICK"] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPlatform(p)}
              className={`py-2 text-xs font-sans font-semibold rounded-md transition-colors cursor-pointer ${
                platform === p
                  ? "bg-[#09090B] text-white dark:bg-white dark:text-[#09090B]"
                  : "text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-white dark:bg-[#18181B] border border-[#DC2626] dark:border-[#EF4444] text-[#DC2626] dark:text-[#EF4444] text-xs text-center font-medium">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-sans text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA] uppercase tracking-wider mb-1.5">
              Email / Streaming ID
            </label>
            <div className="relative">
              <MailIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A]" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full h-10 pl-10 pr-4 rounded-lg bg-white dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A] focus:border-[#09090B] dark:focus:border-white focus:outline-none text-xs text-[#09090B] dark:text-white placeholder:text-[#71717A] transition-colors"
                placeholder="creator@streaming.in"
              />
            </div>
          </div>

          <div>
            <label className="block font-sans text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA] uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <LockIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A]" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full h-10 pl-10 pr-4 rounded-lg bg-white dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A] focus:border-[#09090B] dark:focus:border-white focus:outline-none text-xs text-[#09090B] dark:text-white placeholder:text-[#71717A] transition-colors"
                placeholder="••••••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 rounded-lg font-sans font-semibold text-xs bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] transition-colors flex items-center justify-center gap-2 disabled:opacity-60 mt-2 cursor-pointer"
          >
            {loading ? (
              <span>Authenticating Studio...</span>
            ) : (
              <>
                <span>Enter Creator Studio</span>
                <ArrowRightIcon className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Quick Studio Access */}
        <div className="mt-6 pt-5 border-t border-[#E4E4E7] dark:border-[#27272A] space-y-2.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
            Verified Studio Profiles
          </div>
          {studioProfiles.map((profile) => (
            <button
              key={profile.slug}
              type="button"
              onClick={() => {
                switchCreatorProfile(profile.slug);
                router.push("/dashboard");
              }}
              className="w-full p-3 rounded-lg bg-white dark:bg-[#09090B] border border-[#E4E4E7] dark:border-[#27272A] hover:border-[#09090B] dark:hover:border-white text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#09090B] dark:text-white truncate">
                  Continue as {profile.displayName}
                </div>
                <div className="font-mono text-[11px] text-[#71717A] truncate">
                  {profile.handle} · {profile.slug === "aarav" ? "YouTube & Socials Linked" : "Standard Profile"}
                </div>
              </div>
              <ArrowRightIcon className="w-3.5 h-3.5 text-[#71717A] shrink-0" />
            </button>
          ))}
        </div>

        {/* Footer info */}
        <div className="mt-6 pt-6 border-t border-[#E4E4E7] dark:border-[#27272A] text-center space-y-3">
          <div className="flex items-center justify-center gap-2 text-xs text-[#52525B] dark:text-[#A1A1AA]">
            <ShieldCheckIcon className="w-4 h-4 text-[#09090B] dark:text-white" />
            <span className="font-mono text-[11px] tracking-tight">TLS 1.3 // 256-BIT SESSION</span>
          </div>
          <Link
            href="/"
            className="block font-sans text-xs text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white transition-colors"
          >
            Return to Streamly Homepage
          </Link>
        </div>
      </div>
    </main>
  );
}
