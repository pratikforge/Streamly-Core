"use client";

import React from "react";

export interface StreamlyBrandLogoProps {
  className?: string;
  size?: number;
  theme?: "light" | "dark" | "auto";
  showText?: boolean;
  textClassName?: string;
}

export function StreamlyBrandLogo({
  className = "",
  size = 32,
  theme = "auto",
  showText = false,
  textClassName = "",
}: StreamlyBrandLogoProps) {
  const gradientId = React.useId();

  // Determine text color classes based on theme prop
  const textThemeClass =
    theme === "light"
      ? "text-zinc-900"
      : theme === "dark"
      ? "text-zinc-100"
      : "text-zinc-900 dark:text-zinc-100";

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 overflow-visible"
        aria-label="Streamly Logo"
      >
        <defs>
          <linearGradient
            id={`${gradientId}-primary`}
            x1="4"
            y1="4"
            x2="28"
            y2="28"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#4338CA" />
          </linearGradient>
          <linearGradient
            id={`${gradientId}-accent`}
            x1="18"
            y1="8"
            x2="29"
            y2="24"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="100%" stopColor="#4F46E5" />
          </linearGradient>
        </defs>

        {/* Play Glyph / Dynamic Ingestion Arrow */}
        <path
          d="M6 7.2C6 5.8 7.5 4.9 8.7 5.7L21.2 13.9C22.3 14.6 22.3 16.2 21.2 16.9L8.7 25.1C7.5 25.9 6 25.0 6 23.6V7.2Z"
          fill={`url(#${gradientId}-primary)`}
        />

        {/* Dynamic Sound Wave 1 (Live Audio / Tip Pulse) */}
        <path
          d="M23 10.5C24.6 12.1 25.5 13.9 25.5 16C25.5 18.1 24.6 19.9 23 21.5"
          stroke={`url(#${gradientId}-accent)`}
          strokeWidth="2.75"
          strokeLinecap="round"
        />

        {/* Dynamic Sound Wave 2 (High Energy / Hype Spike) */}
        <path
          d="M27.5 7.5C29.8 10 31 12.8 31 16C31 19.2 29.8 22 27.5 24.5"
          stroke={`url(#${gradientId}-accent)`}
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
      </svg>

      {showText && (
        <span
          className={`font-display font-extrabold text-base tracking-wider transition-colors ${textThemeClass} ${textClassName}`}
        >
          STREAMLY
        </span>
      )}
    </div>
  );
}

export default StreamlyBrandLogo;
