# Streamly Monochrome Obsidian Design System (`DESIGN.md`)

Canonical design tokens, 3-tier monochrome Obsidian/Pure-White surface contracts, typography scale, elevation, and component invariants for Streamly.

---

## 1. Core Visual DNA & Design Philosophy
- **Aesthetic Direction:** High-contrast 3-tier monochrome Obsidian (dark default) and Pure-White (light mode) studio minimalism. Architectural hairlines, crisp geometric display typography, and utilitarian workstation density.
- **Strict Chromatic Purge:**
  - **ZERO Gradients:** Strictly zero `linear-gradient`, `radial-gradient`, `bg-gradient-*`, or SVG `<linearGradient>` anywhere in CSS, components, or brand marks.
  - **ZERO Chromatic Surfaces:** Strictly zero blue, purple, indigo, violet, slate, emerald, green, teal, amber, yellow, orange, or cream (`#FAFAF9`, `#f8fafc`, `#eef2ff`, `#1e1b4b`, `#ecfdf5`, `#fffbeb`) backgrounds or accents.
  - **Single Semantic Signal:** Danger / Censor / Destructive states ONLY use `#DC2626` (light) or `#EF4444` (dark) text or a `1px` border on a neutral monochrome surface.
- **Anti-Slop Invariants:**
  - Zero `lucide-react` imports: bespoke inline `<svg viewBox="0 0 24 24">` only.
  - Zero `animate-pulse` or `animate-ping` status dots.
  - Zero decorative buzzword pills, zero glowing borders, zero emojis in UI chrome.

---

## 2. 3-Tier Monochrome Primitive & Semantic Tokens

### Dark Default (Obsidian)
```yaml
dark_obsidian_tokens:
  surfaces:
    canvas_primary: "#000000 / #09090B"
    sidebar_surface: "#111113"
    card_surface: "#18181B"
    hover_inset: "#27272A"
  borders:
    border_default: "#27272A"
    border_subtle: "#18181B"
    border_strong: "#3F3F46"
    border_focus: "#FFFFFF"
  typography:
    text_primary: "#FFFFFF"
    text_secondary: "#A1A1AA"
    text_muted: "#71717A"
  cta:
    background: "#FFFFFF"
    text: "#09090B"
    hover_background: "#E4E4E7"
  danger_censor_signal:
    text: "#EF4444"
    border: "1px solid #EF4444"
    surface: "transparent (neutral #18181B)"
```

### Light Mode (Pure-White)
```yaml
light_pure_white_tokens:
  surfaces:
    canvas_primary: "#FFFFFF"
    subtle_surface: "#FAFAFA"
    hover_inset: "#F4F4F5"
    card_surface: "#FFFFFF"
  borders:
    border_default: "#E4E4E7"
    border_subtle: "#F4F4F5"
    border_strong: "#D4D4D8"
    border_focus: "#09090B"
  typography:
    text_primary: "#09090B"
    text_secondary: "#52525B"
    text_muted: "#71717A"
  cta:
    background: "#09090B"
    text: "#FFFFFF"
    hover_background: "#27272A"
  danger_censor_signal:
    text: "#DC2626"
    border: "1px solid #DC2626"
    surface: "transparent (neutral #FFFFFF)"
```

---

## 3. Typography Scale & Hierarchy

```yaml
typography_hierarchy:
  font_family:
    display: "var(--font-display), 'Michroma', sans-serif (Cursor logo aesthetic: uppercase geometric wide sans, weight 400)"
    sans: "var(--font-sans), 'Space Grotesk', sans-serif"
    mono: "var(--font-mono), 'JetBrains Mono', monospace"
  monospaced_usage_boundary: "STRICTLY machine data only: cryptographic hashes, stream IDs, UUIDs, timestamps, and tabular numeral alignment ('font-mono tabular-nums'). Regular UI copy, buttons, and labels MUST use Space Grotesk or Michroma."
  scale:
    brand_wordmark: "font-display uppercase tracking-[0.14em]"
    display_hero: "font-display text-2xl md:text-4xl uppercase tracking-[0.06em] leading-tight text-zinc-950 dark:text-white"
    section_heading: "font-sans text-xl font-semibold tracking-tight text-zinc-950 dark:text-white"
    card_title: "font-sans text-base font-semibold text-zinc-950 dark:text-white"
    body_default: "font-sans text-sm font-normal text-zinc-950 dark:text-zinc-100 leading-relaxed"
    body_small: "font-sans text-xs font-normal text-zinc-600 dark:text-zinc-400 leading-normal"
    micro_meta: "font-sans text-[11px] font-medium text-zinc-500 uppercase tracking-wider"
```

---

## 4. Structured Elevation & Hairline Tokens

```yaml
elevation_and_borders:
  hairline_borders:
    card: "border border-[#E4E4E7] dark:border-[#27272A]"
    divider: "border-b border-[#E4E4E7] dark:border-[#27272A]"
    modal: "border border-[#D4D4D8] dark:border-[#3F3F46]"
  shadows:
    none: "shadow-none"
    xs: "shadow-[0_1px_2px_0_rgba(0,0,0,0.04)]"
    sm: "shadow-[0_1px_3px_0_rgba(0,0,0,0.08)]"
  radii:
    sm: "rounded-md (6px)"
    md: "rounded-lg (8px)"
    lg: "rounded-xl (12px)"
```

---

## 5. Authoritative Component Contracts

```yaml
component_contracts:
  primary_cta:
    classes: "h-9 px-4 rounded-lg bg-[#09090B] text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors focus:ring-2 focus:ring-[#09090B]/20 dark:focus:ring-white/30 focus:outline-none"
  secondary_button:
    classes: "h-9 px-4 rounded-lg bg-white hover:bg-[#F4F4F5] border border-[#E4E4E7] text-[#09090B] dark:bg-[#18181B] dark:hover:bg-[#27272A] dark:border-[#27272A] dark:text-white text-xs font-semibold transition-colors focus:outline-none"
  danger_button:
    classes: "h-9 px-4 rounded-lg bg-transparent border border-[#DC2626] text-[#DC2626] hover:bg-[#F4F4F5] dark:border-[#EF4444] dark:text-[#EF4444] dark:hover:bg-[#27272A] text-xs font-semibold transition-colors focus:outline-none"
  filter_chip:
    classes: "h-7 px-2.5 rounded-md text-xs font-medium border transition-colors cursor-pointer"
    active: "bg-[#09090B] border-[#09090B] text-white dark:bg-white dark:border-white dark:text-[#09090B]"
    inactive: "bg-white border-[#E4E4E7] text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B] dark:bg-[#18181B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:bg-[#27272A] dark:hover:text-white"
  input_field:
    classes: "h-9 px-3 rounded-lg bg-white border border-[#E4E4E7] text-[#09090B] placeholder:text-[#71717A] focus:border-[#09090B] dark:bg-[#09090B] dark:border-[#27272A] dark:text-white dark:focus:border-white text-xs focus:outline-none transition-colors"
  selection_highlight:
    classes: "selection:bg-white selection:text-black"
```

---

## 6. Iconography & Brand Mark Contract

```yaml
iconography_system:
  library: "ZERO lucide-react imports. Bespoke inline <svg viewBox='0 0 24 24'> only."
  brand_mark: "Geometric prism/play cube SVG mark with solid monochrome facets (#FFFFFF/#D4D4D8/#52525B dark; #09090B/#3F3F46/#A1A1AA light) and ZERO <linearGradient>."
  optical_scales:
    micro: "w-3 h-3 (12px), strokeWidth 2.0"
    small: "w-3.5 h-3.5 (14px), strokeWidth 1.75"
    regular: "w-4 h-4 (16px), strokeWidth 1.75"
    medium: "w-5 h-5 (20px), strokeWidth 1.75"
    large: "w-6 h-6 (24px), strokeWidth 1.5"
  semantic_colors:
    primary: "text-[#09090B] dark:text-white"
    secondary: "text-[#52525B] dark:text-[#A1A1AA]"
    danger_censor: "text-[#DC2626] dark:text-[#EF4444]"
  design_invariants:
    zero_boxed_icons: "Never enclose solitary functional icons in heavy bordered squares or circles."
    obs_overlay_transparency: "Preserve .obs-overlay-canvas and [data-overlay-root] transparent backgrounds."
```
