# 2026-12-25 — Shared navbar with About us, About page and Services redesign
Branch `chore/automated-testing-foundation` → `develop`

## Before and why
The `/services` route lacked the floating navigation bar, used a plain header band, and had no visual banner or quick-jump links. There was no dedicated `/about` page or `About us` navigation entry reflecting Eduvion Global's company introduction documents.

## Change and scope
- **Shared navigation** ([`src/app/site-nav.tsx`](../../src/app/site-nav.tsx), [`src/app/hero.tsx`](../../src/app/hero.tsx)): Extracted the floating pill navbar and back-to-top shortcut into a shared client component used on `/`, `/about` and `/services`. Updated top-level items to `About us` (dropdown with *Who we are*, *Mission & vision*, *Our goals*, and *Why choose Eduvion*), `Destinations`, `Services`, `Courses`, `Scholarships` and `Contact`.
- **About us page** ([`src/app/about/page.tsx`](../../src/app/about/page.tsx)): Added `/about` using the supplied company introduction deck (*Who we are*, 4 focus areas, *Mission & vision*, 4 goals, and *Why choose Eduvion* with 7 differentiators) plus shared navbar and footer.
- **Services page & banner** ([`src/app/services/page.tsx`](../../src/app/services/page.tsx), [`public/landing/services-banner.jpg`](../../public/landing/services-banner.jpg)): Generated a 16:9 golden-hour campus consultation banner and rebuilt `/services` with the shared navbar, full-bleed banner with navy gradient scrim, quick-jump anchor pills, accent-bordered service cards and contextual WhatsApp enquiry buttons using the curved orange wave fill (`.waveBtn`).
- **Styling** ([`src/app/globals.css`](../../src/app/globals.css)): Added frosted dropdown, reusable `.waveBtn`, sub-page banner, services guide card and About section styles.

## Trade-offs
The navbar change intentionally updates the visible top navigation links on the desktop homepage, which shifts the `hero-1440` visual baseline (2,777 px, 0.01 ratio, solely in the navbar text links). The existing baseline was intentionally left untouched pending Jim's approval.

## Verification and recovery
Ran `npm run verify` inside `eduvion-dev-app-1`:
- `lint`: passed
- `typecheck`: passed
- `test`: 12/12 Vitest tests passed
- `build`: passed
- `test:e2e`: 15/16 Playwright tests passed in 42.3s (all functional, layout 320–1440, WCAG `@a11y` on `/` and `/services`, and `@visual hero 390` passed). Only `@visual hero 1440` differed due to the expected navbar link change (`test-results/landing--visual-hero-1440/hero-1440-diff.png`).

After Jim approves the updated desktop navbar screenshot, run `npm run test:visual -- -g "hero 1440" --update-snapshots=changed` inside the Dev Container.

To recover, revert the listed files and delete `src/app/site-nav.tsx`, `src/app/about/page.tsx` and `public/landing/services-banner.jpg`.
