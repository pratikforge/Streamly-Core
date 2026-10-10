"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, ArrowRight, Crown, Layers, Sparkles } from "lucide-react";

export function PricingSection() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");

  const plans = [
    {
      name: "Free",
      icon: (
        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
          <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
            <path d="M12 2L2 22h20L12 2zm0 4.5l6.5 13H5.5L12 6.5z" />
          </svg>
        </div>
      ),
      price: "₹0",
      period: "/ month",
      subtitle: "Perfect to get started",
      features: [
        "Basic alerts & widgets",
        "Streamly branding",
        "Essential analytics",
        "Community support",
      ],
      buttonText: "Get Started",
      popular: false,
      darkButton: false,
    },
    {
      name: "Pro",
      icon: (
        <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-[#FF5B14]">
          <Crown className="w-5 h-5 fill-current" />
        </div>
      ),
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
      buttonText: "Get Started",
      popular: true,
      darkButton: true,
    },
    {
      name: "Plus",
      icon: (
        <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700">
          <Layers className="w-5 h-5" />
        </div>
      ),
      price: billingCycle === "monthly" ? "₹999" : "₹799",
      period: "/ month",
      subtitle: "For professional creators",
      features: [
        "Everything in Pro",
        "Advanced customization",
        "Clip & highlight tools",
        "Early access to new features",
        "Dedicated support",
      ],
      buttonText: "Get Started",
      popular: false,
      darkButton: false,
    },
  ];

  return (
    <section id="pricing" className="relative py-20 sm:py-28 bg-white border-t border-slate-150/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Topbar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF5B14] mb-3">
              <span className="w-2 h-2 rounded-full bg-[#FF5B14]" />
              <span>Simple, Transparent Pricing</span>
            </div>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl text-slate-900 tracking-tight">
              Start for Free. <br />
              Upgrade as You Grow.
            </h2>
          </div>

          {/* Monthly / Yearly Toggle */}
          <div className="inline-flex p-1.5 rounded-full bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                billingCycle === "monthly"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("yearly")}
              className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold transition-all ${
                billingCycle === "yearly"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <span>Yearly</span>
              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                Save 20%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-3xl p-8 flex flex-col justify-between transition-all duration-300 ${
                plan.popular
                  ? "bg-white border-2 border-[#FF5B14] shadow-card-elevated md:-translate-y-2 ring-4 ring-orange-500/10"
                  : "bg-white border border-slate-200/80 hover:border-slate-300 shadow-card-soft"
              }`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-3.5 right-6 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#FF5B14] to-[#FFA000] text-white text-[11px] font-extrabold tracking-wide shadow-sm">
                  Most Popular
                </div>
              )}

              <div>
                {/* Header Icon & Title */}
                <div className="flex items-center gap-3 mb-6">
                  {plan.icon}
                  <h3 className="font-display font-extrabold text-xl text-slate-900">
                    {plan.name}
                  </h3>
                </div>

                {/* Price */}
                <div className="mb-2">
                  <span className="font-display font-black text-4xl text-slate-900">
                    {plan.price}
                  </span>
                  <span className="text-sm font-medium text-slate-500 ml-1.5">
                    {plan.period}
                  </span>
                </div>

                <p className="text-xs text-slate-500 mb-8 font-medium">
                  {plan.subtitle}
                </p>

                {/* Feature List */}
                <ul className="space-y-3.5 mb-8">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-3 text-sm text-slate-700">
                      <Check className="w-4 h-4 text-orange-500 flex-shrink-0 stroke-[2.5]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Button */}
              <Link
                href="/dashboard"
                className={`w-full py-3.5 px-6 rounded-full text-xs font-bold tracking-wide flex items-center justify-center gap-2 transition-all transform active:scale-95 ${
                  plan.darkButton
                    ? "bg-slate-900 hover:bg-black text-white shadow-md hover:shadow-lg"
                    : "bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 shadow-xs"
                }`}
              >
                <span>{plan.buttonText}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
