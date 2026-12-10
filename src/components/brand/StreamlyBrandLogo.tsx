"use client";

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
  const textThemeClass =
    theme === "light"
      ? "text-[#09090B]"
      : theme === "dark"
      ? "text-white"
      : "text-[#09090B] dark:text-white";

  const topFacetClass =
    theme === "light"
      ? "fill-[#09090B]"
      : theme === "dark"
      ? "fill-white"
      : "fill-[#09090B] dark:fill-white";

  const leftFacetClass =
    theme === "light"
      ? "fill-[#3F3F46]"
      : theme === "dark"
      ? "fill-[#D4D4D8]"
      : "fill-[#3F3F46] dark:fill-[#D4D4D8]";

  const rightFacetClass =
    theme === "light"
      ? "fill-[#A1A1AA]"
      : theme === "dark"
      ? "fill-[#52525B]"
      : "fill-[#A1A1AA] dark:fill-[#52525B]";

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-label="Streamly Logo"
      >
        {/* Top isometric prism facet */}
        <polygon points="16,3 28,10 16,17 4,10" className={topFacetClass} />
        {/* Left isometric play-cube facet */}
        <polygon points="4,10 16,17 16,29 4,22" className={leftFacetClass} />
        {/* Right isometric shadow facet */}
        <polygon points="28,10 28,22 16,29 16,17" className={rightFacetClass} />
      </svg>

      {showText && (
        <span
          className={`font-display uppercase tracking-[0.14em] text-sm transition-colors ${textThemeClass} ${textClassName}`}
        >
          STREAMLY
        </span>
      )}
    </div>
  );
}

export default StreamlyBrandLogo;
