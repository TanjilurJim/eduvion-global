# 2026-12-25 — Landing page animation timing and navigation contrast
Branch `feature/landing-page` → `develop`

## Before and why
The long Why Eduvion scroll track triggered its title too early. At the last scroll position the header lost contrast. Checklist lines decoded quickly and country links lacked the navigation underline.

## Change and scope
hero.tsx keeps the floating state whenever scrollY exceeds eight pixels. landing-motion.ts observes the sticky title itself and lets the sheet settle before decoding over 3.66 seconds. globals.css shares the underline timing, sweeps orange across country names and highlights “study?” in orange.

## Trade-offs
The passive scroll listener and observer are cleaned up on unmount. Reduced motion skips the animated effects. Country selection keeps the same visual cue as hover.

## Verification and recovery
Lint, TypeScript and the production build passed in Docker. Chromium checked the final scroll position at 1440, 390 and 320 pixels, forward and reverse heading visibility, country highlights and final checklist copy. Restore these changes together with their prior study-options versions to roll back. No schema changes.
