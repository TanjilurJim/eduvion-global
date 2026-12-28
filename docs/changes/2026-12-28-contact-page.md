# 2026-12-28 — Complete Contact us page and direct enquiry API
Branch `feature/destinations-menu` → `develop`

## Before and why
An unfinished `/contact` scaffold existed without styles, direct-channel cards, FAQ guidance or browser tests. The header and footer already linked to `/contact` and `/contact#consultation`. After initial review, Jim requested removing the `Open WhatsApp` / `Open email` buttons and the boarding-pass draft preview in favor of a single `Send message` form that posts directly with a subject derived from both `How can we help?` and `Preferred destination`. He also shared a screenshot showing the paper plane jumping back to the start dot after the GSAP entrance cleared the SVG `transform` attribute.

## Change and scope
Completed and styled `src/frontend/modules/contact`, added `POST /api/contact`, and imported `src/frontend/modules/contact/contact.css` from `src/frontend/globals.css`, keeping all existing selector orders intact.

- `contact-page.tsx` renders a navy editorial hero with direct Gulshan contact links, quick guide links (`/destinations`, `/services`), an inline SVG paper-plane flight trail (outer static `<g transform="translate(430 8) rotate(-14)">` wraps inner animated `.contactFlightPlane` so GSAP `clearProps: "transform"` cannot reset its position), a two-column contact directory built from `src/frontend/shared/content/office.ts`, the Gulshan office showcase with `OfficeMap` and Google Maps directions, and a FAQ section reusing `FaqItem`.
- `enquiry.tsx` renders a single-button `Send message` form with a segmented quick topic selector, name, email, optional phone/WhatsApp, all nine service options plus `Migration Services` and `General enquiry`, the 14 destination options from `regions`, a hidden honeypot input, a live subject preview (`<topic> — <destination>`), and inline `aria-live="polite"` status feedback.
- `enquiry-payload.ts` shares `buildEnquirySubject`, allow-lists, length limits and `validateEnquiry` (stripping CR/LF characters and handling the silent honeypot) between the form and route handler.
- `src/app/api/contact/route.ts` validates JSON payloads (`400`), accepts honeypot hits silently (`200`), and returns an honest `503` (`code: "not_configured"`) until Jim chooses and configures an email provider (SMTP or transactional email API). No fake success is reported.
- `contact-content.ts` holds the quick intent presets and FAQ answers grounded in existing Eduvion copy.
- `copy-button.tsx` provides clipboard copy with `aria-live="polite"` feedback.
- `contact-motion.tsx` reuses `smoothScroll` and `replay` for staggered hero entry, dashed flight-path reveal, gentle plane float, scroll reveals and `ResizeObserver` refresh, disabled under `prefers-reduced-motion`.
- `tests/integration/contact-api.test.ts` covers subject composition, header-injection stripping, invalid inputs (`400`), honeypot (`200`) and unconfigured delivery (`503`).
- `tests/browser/contact.spec.ts` covers single Send button UX (no `Open WhatsApp`, `Open email` or `Dhaka student` preview), live combined subject, honest `503` + mocked `200` submit, paper-plane position regression after animation completes, office details/map/copy/FAQs, 320px width and reduced motion, header navigation to `#consultation`, and axe WCAG A/AA checks on `/contact`.

No new packages, database tables or deployment configs changed.

## Trade-offs
Live email sending awaits Jim's choice of provider (SMTP via `nodemailer` vs. transactional API such as Resend/Postmark) and runtime credentials. No opening hours, response SLAs or staff bios were invented. The delivery note and FAQ now explain that online delivery is unavailable. The native form uses POST to keep personal details out of URLs before hydration. Submitting a valid JSON enquiry still requires JavaScript.

## Contact hero refinement
Jim wanted a lighter layout after reviewing the boxed links, fields and repeated labels. The direct links now use orange icons with thin dividers. The form drops the desk label and destination badge, uses underlined fields and pairs the live subject with a compact wave button. When the form has 430px or less of usable space, quick topics use two rows and the submit action stacks below the subject. The animation, destination and service lists and API remain unchanged. To reverse the styling alone, restore the earlier hero and form rules in `contact.css`, the heading and action markup in `enquiry.tsx` and the matching responsive test in `contact.spec.ts`.

## Direct contact links
Jim found the four pastel cards generic and the social links hard to spot. The new “Talk to a counsellor” section pairs the Facebook and Instagram icons and website link with three staggered contact rows. WhatsApp opens a prefilled chat. Phone and email retain direct actions and copy controls. At 370px and below the redundant action text gives way to arrows with accessible names. The footer and contact section share the original SVG artwork in `shared/components/common/social-icons.tsx`. The contact test checks the icons and WhatsApp destination without visiting external sites. To undo just this refinement, restore the four cards, their CSS and motion selectors, the inline footer artwork and prior contact test, then remove the shared icon file.

## Verification and recovery
- After the refinement, all seven contact browser checks passed including the new responsive layout assertions. Chromium screenshots at 320, 390, 965 and 1440px showed no horizontal overflow.
- After the social icon and contact row changes, Chromium previews at 320, 390, 965 and 1440px showed no horizontal overflow. All seven Contact tests passed. Final `npm run verify` passed lint, type checking, 18 Vitest tests, the production build and 56 of 58 browser tests. The two existing homepage hero screenshot differences at 390 and 1440px remain pending review. Baselines were preserved.
- Before the hero refinement, the check after switching to the direct `Send message` form and fixing the paper-plane transform bug: `npm run verify:quick && npm run build && npx playwright test tests/browser/contact.spec.ts` passed lint, typecheck, **18/18** Vitest tests, production build (`○ /contact`, `ƒ /api/contact`), and **6/6** contact browser tests including `@a11y WCAG /contact` and the animated paper-plane regression test.
- Earlier full `npm run verify` on the first version passed lint, typecheck, 14/14 Vitest tests, production build and 54/56 Playwright tests; the only two failures were the pre-existing homepage hero visual baselines (`hero 390` and `hero 1440`) retained per Jim's decision.
- Visual review in headless Chromium confirmed desktop (`1440×900`, motion enabled after 2s) and mobile (`390px`) layouts and zero horizontal overflow at `320px` and `390px`.

To undo, remove `src/app/api/contact/route.ts`, `src/frontend/modules/contact/enquiry-payload.ts`, `tests/integration/contact-api.test.ts`, `tests/browser/contact.spec.ts`, `src/frontend/modules/contact/contact-content.ts`, `copy-button.tsx`, `contact.css`, its import in `globals.css`, and restore the previous `contact-page.tsx`, `contact-motion.tsx` and `enquiry.tsx`.
