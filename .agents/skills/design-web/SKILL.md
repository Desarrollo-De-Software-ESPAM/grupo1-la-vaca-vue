---
name: design-web
description: >-
  Enforce the La Vaca visual design language (based on the project mockup),
  320px mobile-first responsive layout rules, and mandatory >= 95% Lighthouse
  scores across Performance, Accessibility, Best Practices, and SEO. Use when
  designing, implementing, or auditing pages, design-system components,
  responsive breakpoints, or Lighthouse quality checks.
---

# La Vaca Web Design & Lighthouse Quality Skill

This skill defines the visual design specification, **320px mobile-first** responsive rules, and **>= 95% Lighthouse** quality gate for **La Vaca**.

## 1. Visual Design System (Mockup Reference)

Always consume CSS variables and mixins from `src/styles/tokens.scss` — **never hardcode hex colors or pixel spacing**.

- **Palette & Contrast:**
  - Primary CTA: `--color-primary` (`#f5c842`) with dark ink `--color-text-on-primary` (`#161e2e`) to guarantee high contrast.
  - Secondary / Info Accent: `--color-secondary` (`#3b6fe8`), `--color-secondary-soft` (`#eef3fd`), `--color-secondary-border` (`#dce6fa`).
  - Background & Surfaces: `--color-bg-gradient` for hero/landing, `--color-surface` (`#ffffff`) for cards and elevated bars, `--color-border` (`#e2e8f0`).
  - Typography: `--font-sans` (`Plus Jakarta Sans` / `Inter`), `--font-size-display` (`clamp(2.25rem, 4.5vw, 3.5rem)`) for hero H1, `--color-text` (`#161e2e`) for headings, `--color-text-secondary` (`#5a6577`) for body copy.
- **Shape & Elevation:**
  - Buttons & badges use pill geometry (`--radius-full`).
  - Cards and the 3-step summary bar use `--radius-lg` / `--radius-xl` with soft elevation (`--shadow-sm`, `--shadow-md`).
- **Landing / Mockup Structure:**
  - **Navbar:** Cow mascot + `La Vaca` brand on the left, navigation links centered, `Ingresar` (outline/ghost) + `Crear Vaca` (primary yellow) on the right.
  - **Hero (2 columns on desktop, stacked on mobile):**
    - Left: pill badge (`⚡ Diseñado para universitarios`), bold headline (*"Hacer la vaca nunca fue tan fácil."*), concise subtitle, dual pill CTAs (`Iniciar una vaca`, `Ver demo interactiva`), and trust checks (`Sin comisiones ocultas · Cuentas claras`).
    - Right: playful cow/blob visual with floating preview cards (progress bar, member avatars, status badge, and live contribution toast).
  - **Bottom 3-Step Bar:** Single elevated card divided into 3 steps (`1. Crea tu vaca`, `2. Invita a tu grupo`, `3. Divide y celebra`) with `--color-secondary-soft` icon badges.

## 2. Mobile-First Responsive Standard (`320px` Baseline)

Every page and component **must** be designed mobile-first starting at **`320px` viewport width**:

1. **Zero horizontal overflow at `320px`:** No element may cause horizontal scrolling. Use `min-width: 0`, `max-width: 100%`, `flex-wrap: wrap`, and fluid typography (`clamp(...)`).
2. **Progressive enhancement with tokens:** Write base CSS for `320px–639px` first, then layer desktop/tablet adjustments using `@use '.../styles/tokens' as *;` and `@include respond-to(sm | md | lg | xl)` (`640px`, `768px`, `1024px`, `1280px`).
3. **Touch & readability on small screens:**
   - Interactive controls (buttons, links, inputs) must have comfortable tap targets (`>= 44px` height recommended on mobile).
   - Stack multi-column grids, hero columns, and 3-step bars vertically on `320px` with clean `--space-4` / `--space-6` gaps.
   - Ensure navbar links/actions collapse or wrap cleanly at `320px` without clipping.

## 3. Lighthouse Quality Gate (`>= 95%` Mandatory)

All pages must achieve **at least 95%** in every Lighthouse category on a production build:

- **Performance >= 95%**
  - Serve optimized assets (lightweight SVGs, no unoptimized large images).
  - Set explicit dimensions or aspect ratios on media/illustrations to keep CLS near `0`.
  - Keep route chunks lazy-loaded (`() => import(...)`) and avoid blocking scripts.
- **Accessibility >= 95%**
  - Use semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`) and a single `<h1>` per page with logical heading order (`h1` → `h2` → `h3`).
  - Provide `aria-label` on icon-only buttons/navs, `alt` on meaningful images (`aria-hidden="true"` on decorative SVGs).
  - Maintain WCAG AA contrast (never put white text on `--color-primary` `#f5c842`).
  - Keep visible `:focus-visible` outlines for keyboard navigation.
- **Best Practices >= 95%**
  - Zero console errors or uncaught runtime exceptions.
  - Valid HTML5 semantics and safe external links (`rel="noopener noreferrer"` if applicable).
- **SEO >= 95%**
  - `<html lang="es">`, descriptive `<title>`, and `<meta name="description">` in `index.html`.
  - Crawlable `<a href>` / `<RouterLink>` navigation and readable font sizes (`>= 12px`).

### Running Lighthouse Verification

1. Build and serve the production bundle:
   ```sh
   npm run build && npm run preview -- --port 4173
   ```
2. Run Lighthouse (mobile and desktop) and verify every category is **>= 95**:
   ```sh
   npx lighthouse http://localhost:4173 --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=./lighthouse-report.json --chrome-flags="--headless"
   ```
3. Verify the `320px` viewport in DevTools/browser alongside the Lighthouse audit before closing any UI/design issue.
