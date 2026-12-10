import Link from "next/link";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { ArrowRightIcon, ShieldCheckIcon, RadioIcon, FilmIcon, ZapIcon } from "@/components/ui/icons";

export default function AboutPage() {
  const specs = [
    {
      code: "SETTLEMENT_01",
      title: "DIRECT UPI SETTLEMENT",
      description:
        "Zero custodial holding, zero percentage cuts. Audience tips route directly from GPay, PhonePe, or Paytm into your linked bank account.",
      icon: ZapIcon,
    },
    {
      code: "OVERLAY_02",
      title: "OBS BROWSER SOURCES",
      description:
        "Transparent hardware-accelerated alert boxes, live goal trackers, and real-time chat feeds built for 1080p60 broadcasts.",
      icon: RadioIcon,
    },
    {
      code: "MODERATION_03",
      title: "AI CHAT GUARD",
      description:
        "Real-time toxicity, profanity, phone number, and spam link filtering before any tip message hits your stream or TTS queue.",
      icon: ShieldCheckIcon,
    },
    {
      code: "CLIPPING_04",
      title: "AUTO HIGHLIGHT ENGINE",
      description:
        "Detects chat velocity and audio peaks to slice 9:16 vertical shorts with kinetic word-level captions.",
      icon: FilmIcon,
    },
  ];

  const metrics = [
    { label: "PLATFORM COMMISSION", value: "0.00%" },
    { label: "PAYOUT HOLD WINDOW", value: "00:00:00" },
    { label: "OVERLAY LATENCY", value: "< 120MS" },
    { label: "SUPPORTED UPI APPS", value: "ALL BHIM/UPI" },
  ];

  return (
    <main className="min-h-screen flex flex-col bg-white dark:bg-[#09090B] text-[#09090B] dark:text-white">
      <Navbar />

      <section className="pt-32 pb-16 sm:pt-40 sm:pb-20 border-b border-[#E4E4E7] dark:border-[#27272A]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="font-mono text-xs uppercase tracking-widest text-[#52525B] dark:text-[#A1A1AA]">
            ABOUT STREAMLY // ARCHITECTURE
          </div>
          <h1 className="font-display text-2xl sm:text-4xl uppercase tracking-[0.06em] leading-tight text-[#09090B] dark:text-white">
            BUILT FOR DIRECT CREATOR SOVEREIGNTY.
          </h1>
          <p className="font-sans text-base text-[#52525B] dark:text-[#A1A1AA] max-w-2xl leading-relaxed">
            Streamly eliminates middleman payout delays and platform commissions. Creators keep 100% of every tip while running studio-grade OBS alerts, AI moderation, and automated highlight clipping from a single monochrome workstation.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard"
              className="h-9 px-4 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>Open Creator Studio</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/creator/casetoo/about"
              className="h-9 px-4 rounded-lg bg-white hover:bg-[#F4F4F5] border border-[#E4E4E7] text-[#09090B] dark:bg-[#18181B] dark:hover:bg-[#27272A] dark:border-[#27272A] dark:text-white text-xs font-semibold inline-flex items-center transition-colors"
            >
              View Sample Creator Profile
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12 border-b border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#111113]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="p-5 rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] space-y-2"
            >
              <div className="font-sans text-[11px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                {metric.label}
              </div>
              <div className="font-mono tabular-nums text-xl font-semibold text-[#09090B] dark:text-white">
                {metric.value}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {specs.map((spec) => {
            const Icon = spec.icon;
            return (
              <div
                key={spec.code}
                className="p-6 rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#71717A]">
                    {spec.code}
                  </span>
                  <Icon className="w-4 h-4 text-[#09090B] dark:text-white" />
                </div>
                <h2 className="font-display text-sm uppercase tracking-[0.06em] text-[#09090B] dark:text-white">
                  {spec.title}
                </h2>
                <p className="font-sans text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                  {spec.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <Footer />
    </main>
  );
}
