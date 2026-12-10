"use client";

import { useState } from "react";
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
    <main className="min-h-screen flex flex-col bg-white dark:bg-[#09090B] text-[#09090B] dark:text-white selection:bg-[#09090B] selection:text-white dark:selection:bg-white dark:selection:text-[#09090B]">
      <Navbar />
      <Hero onWatchDemo={() => setDemoModalOpen(true)} />
      <FeaturePillars />
      <DashboardShowcase />
      <InteractiveShowcase />
      <IntegrationsBar />
      <CreatorTrust />
      <PricingSection />
      <CtaBanner />
      <Footer />
      <WatchDemoModal
        isOpen={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
      />
    </main>
  );
}
