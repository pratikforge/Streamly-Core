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
    <div className="w-full rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6 space-y-4 shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <GamepadIcon className="w-4 h-4 text-indigo-600 dark:text-zinc-300" />
            <h2 className="font-display font-extrabold text-lg sm:text-xl text-zinc-900 dark:text-zinc-100 tracking-tight">
              Content & Games
            </h2>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Games and streaming content featured on the channel.
          </p>
        </div>

        <button
          type="button"
          className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-1 transition-colors group shrink-0 cursor-pointer"
        >
          <span>View All</span>
          <ArrowRightIcon className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>

      {/* Game Cards Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-2.5">
        {games.map((g, i) => (
          <div
            key={i}
            className="group relative aspect-[3/4] rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-800 flex flex-col justify-end p-2 transition-all hover:border-zinc-400 cursor-pointer shadow-xs"
          >
            {g.image ? (
              <>
                <Image
                  src={g.image}
                  alt={g.name}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              </>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-100 dark:bg-zinc-800 p-2 text-center">
                <GamepadIcon className="w-6 h-6 text-zinc-400 dark:text-zinc-500 mb-1.5" />
              </div>
            )}

            <span className="relative z-10 text-[11px] sm:text-xs font-display font-bold text-white text-center truncate">
              {g.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ContentGamesCard;
