import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: ["class"],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: "#ffffff",
          subtle: "#f8fafc",
        },
        surface: {
          DEFAULT: "#ffffff",
          subtle: "#f8fafc",
          hover: "#f1f5f9",
          card: "#ffffff",
          border: "#e2e8f0",
          inset: "#f1f5f9",
          // Backward compatibility mappings
          dark: "#ffffff",
          darker: "#f8fafc",
          cardHover: "#f1f5f9",
          light: "#ffffff",
          lightCard: "#ffffff",
          lightBorder: "#e2e8f0",
        },
        border: {
          DEFAULT: "#e2e8f0",
          subtle: "#f1f5f9",
          strong: "#cbd5e1",
        },
        brand: {
          50: "#eef2ff",
          100: "#e0e7ff",
          200: "#c7d2fe",
          300: "#a5b4fc",
          400: "#818cf8",
          500: "#6366f1",
          600: "#4f46e5",
          700: "#4338ca",
          800: "#3730a3",
          900: "#312e81",
          purple: "#4f46e5",
        },
        content: {
          primary: "#0f172a",
          secondary: "#475569",
          muted: "#64748b",
        },
      },
      fontFamily: {
        display: ["'Plus Jakarta Sans'", "sans-serif"],
        sans: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      borderRadius: {
        sm: "6px",
        md: "8px",
        lg: "12px",
        xl: "16px",
        "2xl": "20px",
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
        sm: "0 1px 3px 0 rgba(0, 0, 0, 0.08), 0 1px 2px -1px rgba(0, 0, 0, 0.08)",
        md: "0 4px 6px -1px rgba(0, 0, 0, 0.07), 0 2px 4px -2px rgba(0, 0, 0, 0.05)",
        "card-soft": "0 1px 3px 0 rgba(0, 0, 0, 0.05)",
        "card-elevated": "0 4px 6px -1px rgba(0, 0, 0, 0.07), 0 2px 4px -2px rgba(0, 0, 0, 0.05)",
      },
      keyframes: {
        "pulse-subtle": {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.92", transform: "scale(0.99)" },
        },
      },
      animation: {
        "pulse-subtle": "pulse-subtle 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
