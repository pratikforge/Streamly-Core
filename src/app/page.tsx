"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/home/Navbar";
import { Hero } from "@/components/home/Hero";
import { FeaturePillars } from "@/components/home/FeaturePillars";
import { DashboardShowcase } from "@/components/home/DashboardShowcase";
import { InteractiveShowcase } from "@/components/home/InteractiveShowcase";
import { IntegrationsBar } from "@/components/home/IntegrationsBar";
import { CreatorTrust } from "@/components/home/CreatorTrust";
import { PricingSection } from "@/components/home/PricingSection";
import { CtaBanner } from "@/components/home/CtaBanner";
import { Footer } from "@/components/home/Footer";
import { WatchDemoModal } from "@/components/home/WatchDemoModal";

export default function Home() {
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  return (
    <main className="min-h-screen flex flex-col bg-[#FAFAF9] text-slate-900 selection:bg-orange-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar />

      {/* Hero Section */}
      <Hero onWatchDemo={() => setDemoModalOpen(true)} />

      {/* 4 Feature Pillars (Donations, Alerts, Widgets, Analytics) */}
      <FeaturePillars />

      {/* Everything a Creator Needs (Powerful Tools & Isometric Dashboard) */}
      <DashboardShowcase />

      {/* Make Your Stream More Interactive (Carousel / Live Previews) */}
      <InteractiveShowcase />

      {/* Works with Your Favourite Tools (Integrations Bar) */}
      <IntegrationsBar />

      {/* Built for Creators. Trusted by Thousands. (Checklist & Streamer Mosaic) */}
      <CreatorTrust />

      {/* Simple, Transparent Pricing (Monthly / Yearly Tiers) */}
      <PricingSection />

      {/* Join Streamly Today (Dark Metallic CTA Banner) */}
      <CtaBanner />

      {/* Footer */}
      <Footer />

      {/* Interactive Watch Demo Walkthrough Modal */}
      <WatchDemoModal
        isOpen={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
      />
    </main>
  );
}
