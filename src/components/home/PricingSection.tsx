"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckIcon, ArrowRightIcon, CrownIcon, LayersIcon } from "@/components/ui/icons";

export function PricingSection() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");

  const plans = [
    {
      name: "FREE",
      icon: (
        <svg className="w-4 h-4 fill-current text-[#09090B] dark:text-white" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2L2 22h20L12 2zm0 4.5l6.5 13H5.5L12 6.5z" />
        </svg>
      ),
      price: "₹0",
      period: "/ month",
      subtitle: "Essential direct UPI tipping",
      features: [
        "Basic OBS alerts & widgets",
        "Streamly branding",
        "Essential analytics",
        "Community support",
      ],
      popular: false,
    },
    {
      name: "PRO",
      icon: <CrownIcon className="w-4 h-4 text-[#09090B] dark:text-white" />,
      price: billingCycle === "monthly" ? "₹499" : "₹399",
      period: "/ month",
      subtitle: "For growing creators",
      features: [
        "Custom alerts & widgets",
        "No Streamly branding",
        "Advanced analytics",
        "Goals & leaderboards",
        "Priority support",
      ],
      popular: true,
    },
    {
      name: "PLUS",
      icon: <LayersIcon className="w-4 h-4 text-[#09090B] dark:text-white" />,
      price: billingCycle === "monthly" ? "₹999" : "₹799",
      period: "/ month",
      subtitle: "For full-time studios",
      features: [
        "Everything in Pro",
        "AI Chat Guard & TTS",
        "Auto Clipping & Highlight Studio",
        "Early access to new features",
        "Dedicated support",
      ],
      popular: false,
    },
  ];

  return (
    <section
      id="pricing"
      className="py-20 sm:py-28 bg-white dark:bg-[#09090B]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Topbar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="space-y-2">
            <div className="font-mono text-[11px] uppercase tracking-widest text-[#52525B] dark:text-[#A1A1AA]">
              TRANSPARENT PRICING // 0% TIP COMMISSION
            </div>
            <h2 className="font-display text-2xl sm:text-3xl uppercase tracking-[0.06em] text-[#09090B] dark:text-white">
              START FOR FREE. UPGRADE AS YOU GROW.
            </h2>
          </div>

          {/* Monthly / Yearly Toggle */}
          <div className="inline-flex p-1 rounded-lg bg-[#FAFAFA] dark:bg-[#111113] border border-[#E4E4E7] dark:border-[#27272A]">
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                billingCycle === "monthly"
                  ? "bg-[#09090B] text-white dark:bg-white dark:text-[#09090B]"
                  : "text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("yearly")}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                billingCycle === "yearly"
                  ? "bg-[#09090B] text-white dark:bg-white dark:text-[#09090B]"
                  : "text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white"
              }`}
            >
              <span>Yearly</span>
              <span className="font-mono text-[10px] opacity-80">-20%</span>
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-xl p-7 flex flex-col justify-between transition-colors ${
                plan.popular
                  ? "bg-[#FAFAFA] dark:bg-[#18181B] border-2 border-[#09090B] dark:border-white"
                  : "bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2.5">
                    {plan.icon}
                    <h3 className="font-display text-sm uppercase tracking-[0.08em] text-[#09090B] dark:text-white">
                      {plan.name}
                    </h3>
                  </div>
                  {plan.popular && (
                    <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#09090B] text-white dark:bg-white dark:text-[#09090B]">
                      RECOMMENDED
                    </span>
                  )}
                </div>

                <div className="mb-2 flex items-baseline gap-1.5">
                  <span className="font-mono tabular-nums text-3xl font-semibold text-[#09090B] dark:text-white">
                    {plan.price}
                  </span>
                  <span className="font-sans text-xs text-[#71717A]">{plan.period}</span>
                </div>
                <p className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA] mb-6">
                  {plan.subtitle}
                </p>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2.5 text-xs text-[#09090B] dark:text-[#E4E4E7]">
                      <CheckIcon className="w-3.5 h-3.5 text-[#09090B] dark:text-white shrink-0" />
                      <span className="font-sans">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/dashboard"
                className={`h-9 px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                  plan.popular
                    ? "bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7]"
                    : "bg-white hover:bg-[#F4F4F5] border border-[#E4E4E7] text-[#09090B] dark:bg-[#09090B] dark:hover:bg-[#27272A] dark:border-[#27272A] dark:text-white"
                }`}
              >
                <span>Get Started</span>
                <ArrowRightIcon className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
