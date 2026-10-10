# Streamly Final Homepage Implementation Plan

## Overview
Implement the exact final homepage design for Streamly based on the reference design image, transitioning from the previous dark template to the modern, high-converting warm light aesthetic with glowing amber/orange accents, 3D glass visuals, interactive previews, creator proof, pricing calculator/toggle, and comprehensive responsiveness.

---

### Mandatory Plan Guardrails Block (Rule 31)
- **Harmful Command Boundaries**: Zero destructive commands (`rm -rf`, disk wipes, force git operations).
- **VCS & Git Isolation**: All modifications remain strictly local; no autonomous commits or pushes without explicit user authorization.
- **Golden-Path Verification**: Verified through clean compilation (`npm run build` / `next build`) and end-to-end browser walkthrough.

---

## Designated Skills Attribution (Rule 27)
- **Phase 1: Architecture & Component Blueprinting** — `planning-and-task-breakdown`
- **Phase 2: UI Design System & Component Engineering** — `frontend-ui-engineering`, `21st-ui-build`
- **Phase 3: Interactive Features & Motion Polish** — `frontend-ui-engineering`
- **Phase 4: Dead-Code Sweep & Quality Audit** — `code-review-and-quality`, `code-simplification`
- **Phase 5: Golden-Path Smoke Verification** — `verification-before-completion`, `debugging-and-error-recovery`

---

## Milestones & Execution Tasks

### Milestone 1: Layout & Color Tokens (`src/app/globals.css`, `tailwind.config.ts`)
- Design tokens for the warm light theme:
  - Base background: `#FAFAF9` / `#FFFFFF`
  - Text: `#0F172A` (headings), `#64748B` (body)
  - Brand accents: `#FF5B14` -> `#FF8A00` gradient, amber glows, soft orange pills
  - Card surfaces: White glass panels with subtle borders (`#F1F5F9`, `rgba(0,0,0,0.04)`) and warm shadows
- Ensure smooth scrolling, custom scrollbar, and typography (Plus Jakarta Sans + Inter).

### Milestone 2: Navbar Component (`src/components/home/Navbar.tsx`)
- Sticky frosted glass header (`backdrop-blur-md bg-white/80 border-b border-slate-100`).
- Streamly emblem + logo typography.
- Navigation links (`Home`, `Features`, `For Creators`, `Pricing`, `Integrations`).
- Actions: Language selector icon, settings gear, and high-contrast `Get Started ➔` pill button.
- Mobile responsive sheet/drawer toggle.

### Milestone 3: Hero Section & 3D Glass Prism Visual (`src/components/home/Hero.tsx`)
- Eyebrow badge: `All-in-one Creator Platform`.
- High-impact headline:
  - `Stream.`
  - `Support.`
  - `Grow.` (vibrant orange/amber gradient)
- Subtitle & CTA row (`Get Started ➔`, `Watch Demo` modal trigger).
- Platform icons row (YouTube, Twitch, TikTok, Discord, Instagram, Kick).
- Right-side Hero Visual:
  - 3D Glass Prism with amber refraction & specular highlights.
  - Floating 3D frosted glass badges (Heart, Chart, Crown).
  - Floating `👑 2.4K Creators Already Growing` social proof card with avatar stack.

### Milestone 4: Pillar Feature Highlights (`src/components/home/FeaturePillars.tsx`)
- 4 elevated white glass cards:
  1. `Donations & Tips` (Heart icon, direct support)
  2. `Live Alerts` (Bell icon, real-time alerts)
  3. `Stream Widgets` (Widget/puzzle icon, chat & goals)
  4. `Analytics` (Bar chart icon, community growth)
- Interactive hover transitions and diagonal arrow buttons.

### Milestone 5: "Powerful Tools for Every Streamer" Dashboard Showcase (`src/components/home/DashboardShowcase.tsx`)
- Eyebrow: `● Everything a Creator Needs`.
- Heading: `Powerful Tools for Every Streamer`.
- Description & `Explore All Features ➔` button.
- 3D Angled / Perspective Streamer Dashboard Mockup:
  - Sidebar, live stream status tag, viewer/revenue metrics, animated revenue graph.
  - Recent events (Priya, Rohit, Super Donation).
  - Popout floating alert notification: `Aarav donated $50`.

### Milestone 6: "Make Your Stream More Interactive" Showcase (`src/components/home/InteractiveShowcase.tsx`)
- Heading with orange accent & carousel navigation arrows (`‹` / `›`).
- 4 interactive showcase cards:
  1. `Custom Alerts` (dark alertbox mockup with animated tip trigger)
  2. `Goals & Milestones` (radial progress meter 75% with glowing ring)
  3. `Stream Widgets` (live streaming chat simulation with viewer messages)
  4. `Clip & Highlight` (video timeline editor with cutter tool)

### Milestone 7: "Works with Your Favourite Tools" Bar (`src/components/home/IntegrationsBar.tsx`)
- Logo carousel / bar with OBS, Streamlabs, Twitch, YouTube, TikTok, Discord, Instagram, Kick, More.
- Right quick card: `⚡ Easy Setup - Go live in minutes ↗`.

### Milestone 8: "Built for Creators. Trusted by Thousands." (`src/components/home/CreatorTrust.tsx`)
- Left side: Highlighting 5 core creator benefits with orange checkmarks.
- Right side: Dynamic mosaic of streamer portraits with neon studio lighting.
- Floating `👑 10K+ Active Creators` achievement badge & floating heart.

### Milestone 9: "Simple, Transparent Pricing" Section (`src/components/home/PricingSection.tsx`)
- Monthly vs. Yearly (Save 20%) toggle with reactive price calculation.
- 3 tier cards:
  - **Free** (₹0/mo)
  - **Pro** (₹499/mo, "Most Popular" orange badge)
  - **Plus** (₹999/mo)
- Detailed feature checklists and action buttons.

### Milestone 10: Call-To-Action Banner & Footer (`src/components/home/CtaBanner.tsx`, `src/components/home/Footer.tsx`)
- Sleek dark metallic banner with amber perimeter glow, headline, `Get Started for Free ➔`, and avatar proof.
- 5-column footer with brand, Product, Resources, Company, and Stay Updated newsletter with social links.

### Milestone 11: Main Page Assembly (`src/app/page.tsx`) & Watch Demo Modal
- Assemble all modular components into `src/app/page.tsx`.
- Include an interactive "Watch Demo" video/preview modal.
- Verify smooth anchor navigation (`#features`, `#creators`, `#pricing`, `#integrations`).

### Milestone 12: Verification & Smoke Testing
- Check compilation with `npm run build` or `next build`.
- Verify page renders cleanly at `http://localhost:3000`.
- Update Graphify knowledge graph (`graphify update .`).
