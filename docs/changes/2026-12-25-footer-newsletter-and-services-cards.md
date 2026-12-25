# 2026-12-25 — Footer hover sweep, inline newsletter field and service cards
Branch `chore/automated-testing-foundation` → `develop`

## Before and why
Footer links used a plain browser underline on hover instead of matching the orange sweeping hover treatment used on the study destination country names. The newsletter block only linked out via `mailto:`. The homepage "How we can help." section displayed nine services as a flat bordered list with no descriptions or visual hierarchy.

## Change and scope
- **Footer link hover** ([`src/app/globals.css`](../../src/app/globals.css)): Replaced `.details a:hover` with the same orange gradient text sweep and left-to-right `::after` underline used on `.countryList button`, with `prefers-reduced-motion` and `forced-colors` fallbacks.
- **Newsletter signup UI** ([`src/app/newsletter-form.tsx`](../../src/app/newsletter-form.tsx), [`src/app/footer.tsx`](../../src/app/footer.tsx)): Added a client-side pill-shaped translucent input with the `Subscribe` button inside the same field. Submitting validates the email address locally and displays a polite `role="status"` message clarifying that online signup is not connected yet and no data was saved. No backend route, provider or database table was added.
- **Service cards** ([`src/app/services/service-cards.tsx`](../../src/app/services/service-cards.tsx), [`src/app/services/catalog.tsx`](../../src/app/services/catalog.tsx), [`src/app/landing-motion.ts`](../../src/app/landing-motion.ts), [`src/app/hero.tsx`](../../src/app/hero.tsx)): Replaced the flat service link list with a responsive 3×3 editorial 3D flip card grid matching the "What would you like to study?" calibre. Each card front shows its `01 / 09` counter, circular `↗` badge, large display title, `--accent` pastel gradient wash and 22-line flowing SVG ribbon. Hover, keyboard focus or first tap on touch devices flips the inner wrapper `180°` to reveal a deep navy back with the orange title tag, service description, subtle tinted ribbon, bottom accent sweep and a `View details ↗` pill using the same curved rising orange wave fill as `Book a consultation` (starting white with navy text and sweeping upward to orange as the card flips). A stationary stretched `<Link aria-label={name}>` keeps clicking reliable, hover jitter-free and accessible names concise. Reduced motion swaps the 3D flip for a cross-fade. GSAP `ScrollTrigger.batch` entrance reveals run on the outer wrapper, and the `Explore all services` CTA uses the curved-fill hover animation.
- **Footer social icons** ([`src/app/footer.tsx`](../../src/app/footer.tsx), [`src/app/globals.css`](../../src/app/globals.css)): Added inline SVG Facebook and Instagram icons beside the footer social links with `.socialLink` flex alignment and a subtle lift on hover while preserving the orange sweeping text/underline effect.
- **Footer CTA waves** ([`src/app/globals.css`](../../src/app/globals.css)): Updated `Chat on WhatsApp` to start outlined in `#25d366` (with green-tinted icon) and fill upward with a curved green wave on hover/focus, transitioning text and icon to dark tones for contrast. Updated the newsletter `Subscribe` button to start white with navy text and fill upward with the same curved orange wave as `Book a consultation`.
- **Tests** ([`tests/components/content.test.tsx`](../../tests/components/content.test.tsx), [`tests/browser/landing.spec.ts`](../../tests/browser/landing.spec.ts)): Added unit test coverage for newsletter email validation and pending status messaging, and updated the browser test to exercise the inline newsletter form.

## Trade-offs
The newsletter form is intentionally frontend-only until an API endpoint or email provider is wired up; submitting never sends network traffic or pretends to store the address. Pointer glow reacts to hover devices while keyboard focus receives the same elevation, accent bar and clear focus outline. Using a `<div className="serviceCard">` avoids colliding with the global sticky `article` rule used by the process steps.

## Verification and recovery
Ran `npm run verify` inside the `eduvion-dev-app-1` Dev Container after the final edit:
- `lint`: passed
- `typecheck`: passed
- `test`: 12/12 Vitest tests passed
- `build`: passed
- `test:e2e`: 16/16 Playwright tests passed in 30.0s (including WCAG `@a11y` on `/` and `/services`, 320/390/768/1440 layout checks and `@visual` hero snapshots)

An earlier run failed `@a11y` on `/` with `label-content-name-mismatch` because `aria-label` on the full-card link omitted visible description text. Switching to a stretched `<Link>` inside `<h3>` resolved it without weakening any assertion.

To recover, revert the listed files and delete `src/app/newsletter-form.tsx` and `src/app/services/service-cards.tsx`. No migrations or stored data are affected.
