"use client";

import Image from "next/image";
import { GamepadIcon, ArrowRightIcon } from "@/components/ui/icons";

export function ContentGamesCard() {
  const games = [
    { name: "BGMI", image: "/images/games/bgmi.jpg" },
    { name: "Valorant", image: "/images/games/valorant.jpg" },
    { name: "GTA V", image: "/images/games/gtav.jpg" },
    { name: "Minecraft", image: "/images/games/minecraft.jpg" },
    { name: "Call of Duty", image: "/images/games/cod.jpg" },
    { name: "And More...", isPlaceholder: true },
  ];

  return (
    <div className="w-full rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <GamepadIcon className="w-4 h-4 text-[#09090B] dark:text-white shrink-0" />
            <h2 className="font-display text-base sm:text-lg uppercase tracking-[0.06em] text-[#09090B] dark:text-white">
              Content &amp; Games
            </h2>
          </div>
          <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] mt-0.5">
            Games and streaming content featured on the channel.
          </p>
        </div>

        <button
          type="button"
          className="text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white flex items-center gap-1 transition-colors group shrink-0 cursor-pointer"
        >
          <span>View All</span>
          <ArrowRightIcon className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-2.5">
        {games.map((g, i) => (
          <div
            key={i}
            className="group relative aspect-[3/4] rounded-lg overflow-hidden border border-[#E4E4E7] dark:border-[#27272A] bg-[#F4F4F5] dark:bg-[#09090B] flex flex-col justify-end p-2 transition-colors hover:border-[#09090B] dark:hover:border-white cursor-pointer"
          >
            {g.image ? (
              <>
                <Image
                  src={g.image}
                  alt={g.name}
                  fill
                  className="object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
                />
                <div className="absolute inset-0 bg-black/55" />
              </>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#F4F4F5] dark:bg-[#09090B] p-2 text-center">
                <GamepadIcon className="w-5 h-5 text-[#71717A] mb-1.5" />
              </div>
            )}

            <span
              className={`relative z-10 text-[11px] font-sans font-semibold text-center truncate ${
                g.image ? "text-white" : "text-[#52525B] dark:text-[#A1A1AA]"
              }`}
            >
              {g.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ContentGamesCard;
