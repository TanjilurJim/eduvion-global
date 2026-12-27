# 2026-12-27 — Restructure and animate About us page
Branch `feature/about-us-restructure` → `develop`

## Before and why
The `/about` page had four static sections with no motion, no quick-jump navigation, no regional destinations overview, no six-step process guide and no Gulshan office contact block. In addition, unscoped `article` selectors in `journey.css`, `routes.css` and `responsive.css` leaked onto `/about` `<article>` elements, turning even focus cards (`02`, `04`) dark blue behind dark text. Smooth Lenis scrolling was also mounted only in `hero.tsx`.

## Change and scope
- **CSS leak fix** (`src/frontend/modules/home/journey.css`, `src/frontend/modules/home/routes.css`, `src/frontend/shared/styles/responsive.css`): Scoped global `article` rules to `.journey article` so the homepage stacking deck stays unchanged and sub-page `<article>` cards keep their intended colors and padding.
- **Dependency** (`package.json`, `package-lock.json`): Added `lucide-react` inside `eduvion-dev-app-1` for icons in the goals ledger, process timeline, differentiator rows and office details.
- **Content** (`src/frontend/modules/about/content/about.ts`): Kept existing focus areas, goals and differentiators. Added quick-jump links, the four regional destination groups (Company Introduction slide 5), the six-step process (Website Content page 5) and the Gulshan office contact details (Website Content page 6 and slide 26). Did not fabricate leadership team profiles or job listings because neither source provides them.
- **Sections** (`src/frontend/modules/about/components/about-sections.tsx`): Preserved existing anchor IDs (`#who-we-are`, `#mission-vision`, `#goals`, `#why-choose`) and added `#global-reach`, `#our-process`, `#visit-office` and a quick-jump bar matching `/services`.
  - **Who we are**: Plain editorial intro paired with four pastel-washed focus cards reusing the `ServiceCards` SVG ribbon artwork, now readable across all four cards.
  - **Mission & vision**: Clean two-column split on `--paper` with solid `--navy` Mission and white Vision cards matching Company Introduction slide 4, with `data-scramble` headings.
  - **Our goals**: Editorial ledger index with oversized tabular numerals, `lucide-react` icons, hover gradient washes and scroll-drawn hairlines.
  - **Countries we serve**: Native sticky stacking cards matching `ApplicationProcess` (`position: sticky` with staggered `top` offsets), alternating white and `--blue` surfaces with existing destination photography (`sydney.webp`, `toronto.webp`, `london.webp`, `services-banner.jpg`), `<Button variant="wave">` for “Explore universities” and curved orange wave hover fills on country pills.
  - **Our process**: Alternating vertical timeline with a scroll-scrubbed orange progress spine and circular `lucide-react` icon nodes.
  - **Why choose Eduvion**: Clean `--paper` band with a sticky headline and seven white commitment rows.
  - **Visit our office**: Split navy/paper Gulshan office card reusing the landing page's `#25d366` green wave WhatsApp button and `/landing/whatsapp.svg` icon, plus the embedded Crystal Palace Google Maps `<iframe>`.
- **Motion** (`src/frontend/modules/about/components/about-motion.tsx`): Mounted Lenis (`lerp: 0.115, anchors: true`) synced to `ScrollTrigger.update` via `gsap.ticker` for silky smooth wheel scrolling under `prefers-reduced-motion: no-preference`. Added GSAP `quickTo` 3D tilt and SVG ribbon parallax on focus cards, `ScrambleTextPlugin` title reveals with fade-up copy on Mission & Vision, hairline draw on Goals, and scroll-scrubbed spine on Process.
- **Styles** (`src/frontend/modules/about/about.css`): Aligned with Eduvion tokens and existing landing/services/footer component styling.

## Trade-offs
Leadership team and Careers from the sitemap are intentionally omitted until real profiles and open roles are provided. Hungary and Greece/Korea naming differ slightly between the PDF outline (page 1) and the deck (slide 5); slide 5 is used pending confirmation.

## Verification and recovery
Passed inside `eduvion-dev-app-1`: `eslint`, `tsc --noEmit`, `next build`, and both Playwright `@a11y` checks (2 passed). Pre-existing `@visual` hero diffs (`2194` / `3048` px, logo area only) remain untouched pending baseline approval. Visually inspected Chromium captures of `#who-we-are`, `#mission-vision` and `#global-reach` confirming all four focus cards render cleanly, `ScrambleTextPlugin` animates the Mission & Vision headings, and stacking destination cards align properly. Revert `src/frontend/modules/about/`, the scoped `.journey article` edits, `package.json`, `package-lock.json` and delete `about-motion.tsx` and this note to roll back. No schema changes or deployment.
