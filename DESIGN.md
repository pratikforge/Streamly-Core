# Streamly Light Studio Design System (`DESIGN.md`)

Canonical design tokens, color primitives, typography scale, elevation, and component contracts for Streamly's high-contrast, light-mode studio interface.

---

## 1. Core Visual DNA & Design Philosophy
- **Aesthetic Direction:** Editorial studio minimalism fusing Swiss typographic clarity with high-density utilitarian workstation ergonomics.
- **Canvas Baseline:** Pure white `#ffffff` canvas with light slate `#f8fafc` surfaces, crisp 1px hairline borders (`#e2e8f0`), and solid dark `#0f172a` typography.
- **Anti-Slop Invariant:** Zero neon glows, zero decorative trust pills, zero colored pulsing dots, zero typewriter monospace fonts on UI copy, and zero multi-sentence tutorial prose.

---

## 2. Color Primitive Tokens

```yaml
primitive_color_tokens:
  white: "#ffffff"
  slate:
    50: "#f8fafc"
    100: "#f1f5f9"
    200: "#e2e8f0"
    300: "#cbd5e1"
    400: "#94a3b8"
    500: "#64748b"
    600: "#475569"
    700: "#334155"
    800: "#1e293b"
    900: "#0f172a"
    950: "#020617"
  indigo:
    50: "#eef2ff"
    100: "#e0e7ff"
    500: "#6366f1"
    600: "#4f46e5"
    700: "#4338ca"
  emerald:
    50: "#ecfdf5"
    100: "#d1fae5"
    600: "#059669"
    700: "#047857"
  rose:
    50: "#fff1f2"
    100: "#ffe4e6"
    600: "#e11d48"
    700: "#be123c"
  amber:
    50: "#fffbeb"
    100: "#fef3c7"
    600: "#d97706"
    700: "#b45309"
```

---

## 3. Semantic Light Surface & Text Mappings

```yaml
semantic_mappings:
  surfaces:
    canvas_default: "var(--color-canvas) -> #ffffff"
    surface_sidebar: "var(--color-surface-subtle) -> #f8fafc"
    surface_card: "var(--color-surface-card) -> #ffffff"
    surface_hover: "var(--color-surface-hover) -> #f1f5f9"
    surface_inset: "var(--color-surface-inset) -> #f1f5f9"
    surface_accent_subtle: "var(--color-accent-subtle) -> #eef2ff"
  borders:
    border_default: "var(--color-border-default) -> #e2e8f0"
    border_subtle: "var(--color-border-subtle) -> #f1f5f9"
    border_strong: "var(--color-border-strong) -> #cbd5e1"
    border_focus: "var(--color-border-focus) -> #4f46e5"
  typography:
    text_primary: "var(--color-text-primary) -> #0f172a (Contrast: 15.8:1, WCAG AAA)"
    text_secondary: "var(--color-text-secondary) -> #475569 (Contrast: 7.0:1, WCAG AA)"
    text_muted: "var(--color-text-muted) -> #64748b (Contrast: 4.6:1, WCAG AA)"
    text_brand: "var(--color-text-brand) -> #4f46e5 (Contrast: 6.2:1, WCAG AA)"
    text_on_brand: "#ffffff"
```

---

## 4. Typography Scale & Hierarchy

```yaml
typography_hierarchy:
  font_family:
    sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    heading: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif"
    mono: "'JetBrains Mono', SFMono-Regular, Menlo, Monaco, Consolas, monospace"
  monospaced_usage_boundary: "STRICTLY machine data only: cryptographic hashes, stream IDs, UUIDs, timestamps, and tabular numeral alignment ('font-mono tabular-nums'). Regular text, labels, and tags MUST use sans-serif."
  scale:
    display_hero: "text-3xl md:text-4xl font-extrabold tracking-tight leading-tight text-slate-900"
    section_heading: "text-xl font-bold tracking-tight text-slate-900"
    card_title: "text-base font-semibold text-slate-900"
    body_default: "text-sm font-normal text-slate-800 leading-relaxed"
    body_small: "text-xs font-normal text-slate-600 leading-normal"
    micro_meta: "text-[11px] font-medium text-slate-500 uppercase tracking-wider"
```

---

## 5. Structured Elevation & Hairline Tokens

```yaml
elevation_and_borders:
  hairline_borders:
    card: "border border-slate-200"
    divider: "border-b border-slate-200"
    modal: "border border-slate-200/80"
  shadows:
    none: "shadow-none"
    xs: "shadow-[0_1px_2px_0_rgba(15,23,42,0.04)]"
    sm: "shadow-[0_1px_3px_0_rgba(15,23,42,0.06),0_1px_2px_-1px_rgba(15,23,42,0.04)]"
    md: "shadow-[0_4px_6px_-1px_rgba(15,23,42,0.06),0_2px_4px_-2px_rgba(15,23,42,0.04)]"
    dropdown: "shadow-[0_10px_15px_-3px_rgba(15,23,42,0.08),0_4px_6px_-4px_rgba(15,23,42,0.04)]"
  radii:
    sm: "rounded-md (6px)"
    md: "rounded-lg (8px)"
    lg: "rounded-xl (12px)"
    xl: "rounded-2xl (16px)"
```

---

## 6. Authoritative Component Standards

```yaml
component_contracts:
  primary_button:
    classes: "h-9 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition-colors focus:ring-2 focus:ring-slate-900/20 focus:outline-none"
  secondary_button:
    classes: "h-9 px-4 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold shadow-xs transition-colors focus:ring-2 focus:ring-slate-200 focus:outline-none"
  accent_button:
    classes: "h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-colors focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
  filter_chip:
    classes: "h-7 px-2.5 rounded-md text-xs font-medium border transition-colors cursor-pointer"
    active: "bg-slate-900 border-slate-900 text-white"
    inactive: "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
  input_field:
    classes: "h-9 px-3 rounded-lg bg-white border border-slate-200 text-slate-900 text-xs placeholder:text-slate-400 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none transition-colors"
  video_player_card:
    classes: "bg-slate-900 rounded-xl overflow-hidden border border-slate-800 shadow-sm"
```


---

## 7. Iconography Design Tokens & Optical Scale

```yaml
iconography_system:
  library: "Lucide React (v0.400+)"
  optical_scales:
    micro:
      dimension: "w-3 h-3 (12px)"
      stroke_width: 2.0
      usage: "Inline badges, metadata tags, breadcrumb chevrons"
    small:
      dimension: "w-3.5 h-3.5 (14px)"
      stroke_width: 1.75
      usage: "Secondary button icons, table row actions, status indicators"
    regular:
      dimension: "w-4 h-4 (16px)"
      stroke_width: 1.75
      usage: "Primary button actions, input field prefixes, modal dismissals"
    medium:
      dimension: "w-5 h-5 (20px)"
      stroke_width: 1.75
      usage: "Sidebar navigation links, section header icons, stat card accents"
    large:
      dimension: "w-6 h-6 (24px)"
      stroke_width: 1.5
      usage: "Empty state illustrations, hero features, large modal headers"
  semantic_colors:
    primary: "text-slate-900 (Dominant action icons)"
    secondary: "text-slate-500 (Passive, metadata, and directional chevrons)"
    brand: "text-indigo-600 (Studio features, AI moments, primary accents)"
    success: "text-emerald-600 (Verified tips, settled payouts, published clips)"
    warning: "text-amber-500 (Held for review, quota warnings, rate limits)"
    danger: "text-rose-600 (Blocked threats, profanity intercepts, errors)"
  design_invariants:
    zero_boxed_icons: "Strictly ban enclosing solitary functional icons in heavy bordered squares or circles across benefit rows and lists (Rule 15)."
    alignment: "Always pair icons with text using flex items-center gap-1.5 or gap-2 with optical vertical centering."
```
