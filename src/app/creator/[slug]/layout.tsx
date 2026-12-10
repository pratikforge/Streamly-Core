import type { ReactNode } from "react";
import { Navbar } from "@/components/creator/Navbar";

interface CreatorLayoutProps {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}

export default async function CreatorLayout({
  children,
  params,
}: CreatorLayoutProps) {
  const { slug } = await params;
  const slugLower = slug?.toLowerCase() || "casetoo";
  const creatorDisplayName =
    slugLower === "casetoo"
      ? "Casetoo"
      : slugLower.charAt(0).toUpperCase() + slugLower.slice(1);

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#09090B] dark:text-white flex flex-col relative selection:bg-[#09090B] selection:text-white dark:selection:bg-white dark:selection:text-[#09090B] overflow-x-hidden">
      <Navbar creatorName={creatorDisplayName} creatorSlug={slugLower} />
      <div className="flex-1 flex flex-col w-full">{children}</div>
    </div>
  );
}
