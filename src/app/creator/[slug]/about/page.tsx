"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";

import { CreatorHero } from "@/components/creator/CreatorHero";
import { CreatorStats } from "@/components/creator/CreatorStats";
import { AboutBioCard } from "@/components/creator/AboutBioCard";
import { MySetupCard } from "@/components/creator/MySetupCard";
import { WhatIDoCard } from "@/components/creator/WhatIDoCard";
import { ContentGamesCard } from "@/components/creator/ContentGamesCard";
import { MySocialsCard } from "@/components/creator/MySocialsCard";

export default function CreatorAboutPage() {
  const params = useParams();
  const slugParam = (params?.slug as string) || "casetoo";
  const slug = slugParam.toLowerCase();
  const creatorDisplayName =
    slug === "casetoo"
      ? "Casetoo"
      : slug.charAt(0).toUpperCase() + slug.slice(1);

  // Zero-Fake Invariant: currentAmount starts at 0 until backend /api/goals resolves
  const [goal, setGoal] = useState({
    title: "New 4K Dual PC Streaming Setup",
    targetAmount: 150000,
    currentAmount: 0,
  });

  useEffect(() => {
    if (typeof performance !== "undefined") {
      performance.mark("about-mounted");
      try {
        performance.measure("nav-support-to-about", "nav-click-about", "about-mounted");
      } catch {}
    }
  }, []);

  useEffect(() => {
    fetch(`/api/goals?creatorId=${slug}`)
      .then((res) => res.json())
      .then((d) => {
        if (d.success && d.data) {
          setGoal({
            title: d.data.title || "New 4K Dual PC Streaming Setup",
            targetAmount: d.data.targetAmount || 150000,
            currentAmount: d.data.currentAmount || 0,
          });
        }
      })
      .catch(() => {});
  }, [slug]);

  return (
    <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
      <CreatorHero
        creatorName={creatorDisplayName}
        category="Gaming / Live Streaming / Community"
        tagline="Good Games Brighter People"
        showTrustPills={true}
      />

      <CreatorStats
        followers="128K"
        watching="2.4K"
        totalViews="1.2M"
        extended={true}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 space-y-5">
          <AboutBioCard creatorName={creatorDisplayName} />
          <MySetupCard
            title={goal.title}
            currentAmount={goal.currentAmount}
            targetAmount={goal.targetAmount}
          />
        </div>

        <div className="lg:col-span-6 space-y-5">
          <WhatIDoCard creatorSlug={slug} />
          <ContentGamesCard />
          <MySocialsCard creatorSlug={slug} />
        </div>
      </div>
    </main>
  );
}
