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

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {theme === "light" && (
        <img
          src="/brand/streamly-mark-light.png"
          width={size}
          height={size}
          alt="Streamly Logo"
          className="shrink-0 object-contain select-none"
        />
      )}
      {theme === "dark" && (
        <img
          src="/brand/streamly-mark-dark.png"
          width={size}
          height={size}
          alt="Streamly Logo"
          className="shrink-0 object-contain select-none"
        />
      )}
      {theme === "auto" && (
        <>
          <img
            src="/brand/streamly-mark-light.png"
            width={size}
            height={size}
            alt="Streamly Logo"
            className="shrink-0 object-contain select-none dark:hidden"
          />
          <img
            src="/brand/streamly-mark-dark.png"
            width={size}
            height={size}
            alt="Streamly Logo"
            className="hidden shrink-0 object-contain select-none dark:block"
          />
        </>
      )}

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
