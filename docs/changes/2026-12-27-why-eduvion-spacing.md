# 2026-12-27 — Why Eduvion spacing and mobile navigation
Branch `fix/why-eduvion-spacing` → `develop`

## Before and why
The desktop reasons grid centered its content in a nearly viewport-height box. At 1755 × 965 the label started about 299px below the divider. Moving the content up alone left 451px below it. Jim requested compact spacing with the same sticky sequence. Mobile CSS also forced the About submenu open whenever the main menu opened.

## Change and scope
In `study-options.css`, top-align the columns and use a natural-height sticky panel with 80px padding above and below. A 98svh pseudo-element reserves the original scroll distance. In `landing-motion.ts`, ScrollTrigger measures the difference between the track and panel heights on refresh. The 95px sticky offset, scrub value, timeline and reveal order stay the same. Static layouts keep stacked or expanded content with 70px bottom padding plus the final row spacing.

In `site-nav.tsx` and `dropdown.css`, use a mobile disclosure button with expanded state and an overview link inside the submenu. Reset the submenu when closing navigation and allow scrolling on short screens. Desktop retains the direct About link, hover and keyboard access. No URL, data or deployment changes.

## Trade-offs
The divider and padding put the label box 81px from the top. The phone and tablet previously measured 71px. Reach can enter view earlier on tall screens without shortening the sticky sequence. On mobile the About page takes a second tap so that the whole first row can toggle the submenu.

## Verification and recovery
Playwright reproduced the original top gaps at 375 × 667, 768 × 874, 1440 × 900 and 1755 × 965. The additional regressions captured the 451px lower gap and initially visible submenu before the fixes. Seven focused checks passed including sticky travel, forward and reverse reveals, release position and touch toggling. Restore the panel CSS and ScrollTrigger endpoint together to revert spacing. Restore the navbar component and dropdown CSS together to revert the disclosure. Revert corresponding tests with each change.

An immediate Tab from the desktop About link initially skipped the first submenu item during the visibility transition. Make visibility immediate on opening and keep the opacity and transform transitions. Both focused navigation tests passed, including mobile deep-link navigation. Final Dev Container `npm run verify` passed lint, typecheck, 14 Vitest tests, production build and 24 Playwright tests. No baselines were replaced.
