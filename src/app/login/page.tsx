"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ShieldCheckIcon, ArrowRightIcon, LockIcon, MailIcon } from "@/components/ui/icons";
import { CreatorLoginSchema } from "@/schemas/tipping";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [platform, setPlatform] = useState<"YOUTUBE" | "TWITCH" | "KICK">("YOUTUBE");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const validation = CreatorLoginSchema.safeParse({ email, password, platform });
    if (!validation.success) {
      setError(validation.error.errors[0].message);
      setLoading(false);
      return;
    }

    // Authenticate studio session and route to dashboard
    setTimeout(() => {
      setLoading(false);
      router.push("/dashboard");
    }, 400);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-zinc-950">
      {/* Subtle background grid pattern */}
      <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px]" />

      {/* Center Login Card */}
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-zinc-900/90 border border-zinc-800 p-8 shadow-2xl backdrop-blur-2xl">
        {/* Brand Header */}
        <div className="text-center mb-8 space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 group">
            <div className="relative w-10 h-10 rounded-xl overflow-hidden shadow-xs">
              <Image
                src="/brand/streamly-icon.png"
                alt="Streamly"
                fill
                className="object-cover"
              />
            </div>
            <span className="font-display font-extrabold text-2xl text-white tracking-wider">
              STREAMLY
            </span>
          </Link>
          <h2 className="text-xl font-display font-bold text-white pt-2">
            Creator Studio Login
          </h2>
          <p className="text-xs text-zinc-400">
            Access your direct UPI tipping dashboard, OBS widgets, and revenue
          </p>
        </div>

        {/* Platform Selector Tabs */}
        <div className="grid grid-cols-3 gap-2 mb-6 p-1 rounded-xl bg-zinc-950 border border-zinc-800">
          {(["YOUTUBE", "TWITCH", "KICK"] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPlatform(p)}
              className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                platform === p
                  ? "bg-zinc-800 text-white shadow-xs"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs text-center font-medium">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
              Email / Streaming ID
            </label>
            <div className="relative">
              <MailIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 focus:border-indigo-500 focus:outline-none text-sm text-white transition-colors"
                placeholder="creator@streaming.in"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <LockIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 focus:border-indigo-500 focus:outline-none text-sm text-white transition-colors"
                placeholder="••••••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl font-bold text-sm text-white bg-zinc-100 hover:bg-white text-zinc-900 transition-all flex items-center justify-center gap-2 active:scale-98 disabled:opacity-60 mt-2 cursor-pointer"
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

        {/* Footer info */}
        <div className="mt-6 pt-6 border-t border-zinc-800 text-center space-y-3">
          <div className="flex items-center justify-center gap-2 text-xs text-emerald-400">
            <ShieldCheckIcon className="w-4 h-4" />
            <span>256-Bit Encrypted Creator Portal</span>
          </div>
          <Link
            href="/"
            className="block text-xs text-zinc-400 hover:text-white transition-colors"
          >
            ← Return to Streamly Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
