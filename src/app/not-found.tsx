import Link from "next/link";
import { StreamlyBrandLogo } from "@/components/brand/StreamlyBrandLogo";
import { ArrowRightIcon } from "@/components/ui/icons";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 bg-white dark:bg-[#09090B] text-[#09090B] dark:text-white">
      <div className="w-full max-w-md border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#18181B] rounded-xl p-8 text-center space-y-6">
        <div className="flex justify-center">
          <StreamlyBrandLogo size={28} showText />
        </div>

        <div className="space-y-2">
          <div className="font-mono text-xs uppercase tracking-widest text-[#52525B] dark:text-[#A1A1AA]">
            HTTP_STATUS :: 404
          </div>
          <h1 className="font-display text-3xl sm:text-4xl uppercase tracking-[0.06em] text-[#09090B] dark:text-white">
            NOT FOUND
          </h1>
          <p className="font-sans text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
            The requested route does not exist or has been moved.
          </p>
        </div>

        <div className="pt-2 flex items-center justify-center gap-3">
          <Link
            href="/"
            className="h-9 px-4 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <span>Return Home</span>
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/dashboard"
            className="h-9 px-4 rounded-lg bg-white hover:bg-[#F4F4F5] border border-[#E4E4E7] text-[#09090B] dark:bg-[#18181B] dark:hover:bg-[#27272A] dark:border-[#27272A] dark:text-white text-xs font-semibold inline-flex items-center transition-colors"
          >
            Open Studio
          </Link>
        </div>
      </div>
    </main>
  );
}
