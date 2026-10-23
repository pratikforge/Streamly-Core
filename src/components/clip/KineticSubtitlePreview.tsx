"use client";

import React, { useMemo } from "react";
import {
  SubtitleToken,
  SubtitlePresetId,
  SUBTITLE_PRESETS,
  getActiveWordAtTime,
} from "@/lib/subtitleEngine";

interface KineticSubtitlePreviewProps {
  tokens: SubtitleToken[];
  currentTimeMs: number;
  presetId?: SubtitlePresetId;
  onSelectPreset?: (presetId: SubtitlePresetId) => void;
  className?: string;
}

export function KineticSubtitlePreview({
  tokens,
  currentTimeMs,
  presetId = "kinetic-bold-punch",
  onSelectPreset,
  className = "",
}: KineticSubtitlePreviewProps) {
  const config = SUBTITLE_PRESETS[presetId] || SUBTITLE_PRESETS["kinetic-bold-punch"];

  // Find active word in O(log N)
  const { activeIndex } = useMemo(
    () => getActiveWordAtTime(tokens, currentTimeMs),
    [tokens, currentTimeMs]
  );

  // Group tokens into lines of 4-5 words or pauses > 600ms
  const lines = useMemo(() => {
    if (!tokens || tokens.length === 0) return [];
    const grouped: { tokens: SubtitleToken[]; startIndex: number }[] = [];
    let currentLine: SubtitleToken[] = [];
    let lineStartIndex = 0;

    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      const prev = currentLine[currentLine.length - 1];

      if (
        currentLine.length >= 5 ||
        (prev && tok.startMs - prev.endMs > 600)
      ) {
        if (currentLine.length > 0) {
          grouped.push({ tokens: currentLine, startIndex: lineStartIndex });
        }
        currentLine = [tok];
        lineStartIndex = i;
      } else {
        currentLine.push(tok);
      }
    }
    if (currentLine.length > 0) {
      grouped.push({ tokens: currentLine, startIndex: lineStartIndex });
    }
    return grouped;
  }, [tokens]);

  // Determine which line is currently active
  const activeLine = useMemo(() => {
    if (activeIndex < 0) {
      // Find nearest upcoming or recent line within 500ms
      return lines.find((line) => {
        const lineStart = line.tokens[0].startMs;
        const lineEnd = line.tokens[line.tokens.length - 1].endMs;
        return currentTimeMs >= lineStart - 200 && currentTimeMs <= lineEnd + 400;
      });
    }
    return lines.find(
      (line) =>
        activeIndex >= line.startIndex &&
        activeIndex < line.startIndex + line.tokens.length
    );
  }, [lines, activeIndex, currentTimeMs]);

  if (!activeLine) {
    return null;
  }

  return (
    <div
      className={`pointer-events-none select-none flex flex-col items-center justify-center text-center px-4 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 max-w-[90%]">
        {activeLine.tokens.map((token, i) => {
          const globalIdx = activeLine.startIndex + i;
          const isActive = globalIdx === activeIndex;
          const text = config.uppercase ? token.text.toUpperCase() : token.text;

          if (presetId === "kinetic-bold-punch") {
            return (
              <span
                key={globalIdx}
                className={`transition-transform duration-75 text-lg md:text-xl font-extrabold tracking-tight ${
                  isActive
                    ? "scale-110 text-amber-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
                    : "text-white opacity-90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]"
                }`}
              >
                {text}
              </span>
            );
          }

          if (presetId === "kinetic-word-glow") {
            return (
              <span
                key={globalIdx}
                className={`transition-colors duration-75 text-base md:text-lg font-bold tracking-tight ${
                  isActive
                    ? "text-indigo-400 drop-shadow-[0_0_8px_rgba(99,102,241,0.8)]"
                    : "text-white opacity-85"
                }`}
              >
                {text}
              </span>
            );
          }

          if (presetId === "kinetic-box-highlight") {
            return (
              <span
                key={globalIdx}
                className={`transition-all duration-75 text-sm md:text-base font-bold rounded px-1.5 py-0.5 ${
                  isActive
                    ? "bg-white text-zinc-900 shadow-sm"
                    : "text-white bg-black/70"
                }`}
              >
                {text}
              </span>
            );
          }

          // Default: kinetic-editorial-clean
          return (
            <span
              key={globalIdx}
              className={`transition-colors duration-75 text-base md:text-lg font-medium tracking-normal ${
                isActive
                  ? "text-indigo-400 underline decoration-indigo-400 decoration-2 underline-offset-4"
                  : "text-slate-100"
              }`}
            >
              {text}
            </span>
          );
        })}
      </div>
    </div>
  );
}
