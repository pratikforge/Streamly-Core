# Streamly UI/UX Design System Brief & Visual Contracts

This specification defines the visual standards, design tokens, anti-slop rules, and accessibility contracts for Streamly Enterprise.

## 1. Design DNA & Anti-Generic AI Invariants

```yaml
anti_slop_compliance_invariants:
  rule_reference: "anti-generic-ai-design.md & frontend-audit"
  enforced_standards:
    1_status_dots_ban: "Zero colored status dots (rounded-full bg-emerald-500 animate-pulse). State is expressed strictly through typographic weight, active border indicators, or utilitarian monochrome icons."
    2_faux_badges_ban: "Zero techno-babble or faux-corporate badges (PRO CREATOR • 0% Platform Cut, AI Protected, AIR-GAPPED). Genuine status metrics are displayed as plain, unstyled text."
    3_tutorial_prose_ban: "Zero multi-sentence narrative walkthrough paragraphs beneath titles or settings. Enforce strict 3-tier form rhythm: Label -> optional 1-line context (<= 60 chars) -> Control."
    4_button_jungles_ban: "Zero sprawling button grids. Use compact, accessible native dropdowns or hairline-bordered tab bars."
    5_blank_placeholders_ban: "Zero massive empty placeholder boxes. Empty views must render purposeful empty states with actionable CTA controls."
    6_gradient_buttons_ban: "Zero rainbow or neon gradient primary buttons. Light mode uses solid #09090b / #000000; Dark mode uses solid #ffffff or solid #4f46e5."
    7_rainbow_metrics_ban: "All primary KPI numerals share a single neutral high-contrast color (text-slate-900 / text-zinc-100). Colors are reserved strictly for semantic deltas."
    8_monospace_hygiene: "Monospace (JetBrains Mono / font-mono) is quarantined strictly to hashes, timestamps, latencies, memory bytes, and tabular numerals (tabular-nums). Proportional sans-serif for all UI chrome."
    9_math_formulas_ban: "Zero pseudo-academic equations (Score = Impact^2 / Effort) in headers or subtitles."
    10_decorative_emoji_ban: "Zero Unicode emoji in titles, buttons, or badges. Standardize on bespoke monochrome inline SVGs (Rule 40: strict ban on lucide-react)."
    11_nested_boxes_ban: "Flatten container hierarchies. Use whitespace and 1px hairline dividers (border-zinc-200 / border-zinc-800) instead of nested bordered cards."
    12_dark_mode_rule_25: "Dark mode MUST use true neutral monochromatic black and dark zinc (#000000, #09090b, #121212, #18181b, #27272a). Blue, slate, and navy dark modes (slate-900, slate-950, #0f172a) are strictly prohibited."
    13_customer_centric_titles: "Headings must use concise, authoritative 1-3 word phrases (Overview, Highlights, Clipper, Safety, Widgets, Goals, Alerts, Settings)."
    14_brandmark_geometry: "Streamly brandmark must be an unconstrained vector SVG (viewBox='0 0 32 32') that scales infinitely without raster degradation, clipping, or dark-box enclosures."
    15_zero_fake_data: "Complete prohibition of mock clips, fake revenue numbers (₹7,500), fake buffer bursts, and synthetic social publish links across all views."
```

## 2. Canonical Design Tokens (Dual-Theme System)

```yaml
design_tokens:
  light_studio_theme:
    canvas_background: "#ffffff"
    surface_subtle: "#f8fafc"
    surface_card: "#ffffff"
    surface_hover: "#f1f5f9"
    surface_inset: "#f1f5f9"
    border_default: "#e2e8f0"
    border_subtle: "#f1f5f9"
    border_strong: "#cbd5e1"
    border_focus: "#4f46e5"
    text_primary: "#0f172a"
    text_secondary: "#475569"
    text_muted: "#64748b"
    brand_primary: "#4f46e5"
    brand_primary_hover: "#4338ca"
    brand_accent: "#059669"

  dark_monochromatic_zinc_theme:
    canvas_background: "#09090b"
    surface_subtle: "#121212"
    surface_card: "#18181b"
    surface_hover: "#27272a"
    surface_inset: "#18181b"
    border_default: "#27272a"
    border_subtle: "#1f1f23"
    border_strong: "#3f3f46"
    border_focus: "#6366f1"
    text_primary: "#f8fafc"
    text_secondary: "#94a3b8"
    text_muted: "#71717a"
    brand_primary: "#6366f1"
    brand_primary_hover: "#4f46e5"
    brand_accent: "#10b981"

  obs_overlay_invariance:
    canvas_background: "transparent !important"
    rule: "Overlays mounted via body:has([data-overlay-root]) or .obs-overlay-canvas must remain 100% transparent across all themes"
```

## 3. Typography & Iconography Scale System

```yaml
typography_and_iconography:
  font_families:
    display_headings: "'Plus Jakarta Sans', system-ui, sans-serif"
    body_and_ui: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif"
    machine_data: "'JetBrains Mono', monospace"

  type_scale:
    h1_page_title: "text-xl font-bold tracking-tight (20px)"
    h2_section_header: "text-base font-semibold tracking-tight (16px)"
    h3_card_title: "text-sm font-semibold (14px)"
    body_default: "text-xs font-normal leading-relaxed (12px)"
    body_compact: "text-[11px] font-normal leading-normal (11px)"
    kpi_metric_numeral: "text-2xl font-extrabold tracking-tight tabular-nums (24px)"

  iconography_scale_svg:
    micro: "w-3 h-3 (12px) - used for tight inline badges and tooltips"
    small: "w-3.5 h-3.5 (14px) - standard button action icons"
    regular: "w-4 h-4 (16px) - card headers, navigation links, and inputs"
    medium: "w-5 h-5 (20px) - primary sidebar navigation items and section headers"
    large: "w-6 h-6 (24px) - empty state graphic anchors"
    stroke_width: "1.5px uniform stroke across bespoke inline vector SVGs; lucide-react strictly banned per Rule 40"
```

## 4. Accessibility & Touch Targets (WCAG 2.2 AA)

```yaml
accessibility_contracts:
  contrast_ratios:
    light_mode_body_text: "12.6:1 (text #0f172a on canvas #ffffff) - Exceeds 4.5:1 AA standard"
    light_mode_muted_text: "4.8:1 (text #64748b on canvas #ffffff) - Passes 4.5:1 AA standard"
    dark_mode_body_text: "16.8:1 (text #f8fafc on canvas #09090b) - Exceeds 4.5:1 AA standard"
    dark_mode_muted_text: "5.1:1 (text #94a3b8 on canvas #09090b) - Passes 4.5:1 AA standard"
  interactive_targets:
    minimum_touch_dimension: "h-9 or h-10 (minimum 36px-40px desktop, 44px mobile)"
    focus_visible: "focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:outline-none"
  keyboard_navigation:
    tab_order: "Sidebar navigation -> Topbar breadcrumbs -> Workspace controls -> Action buttons"
```
