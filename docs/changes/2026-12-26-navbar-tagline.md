# 2026-12-26 — Navbar logo with tagline
Branch `fix/navbar-tagline` → `develop`

## Before and why
The shared wordmark omitted Education & Migration Pathways.

## Change and scope
Adapted the replacement `file (1).svg` artwork in public/landing/wordmark.svg with a tight viewBox, transparent cutouts, white lettering and larger, thicker tagline paths. Updated SiteNav dimensions and alt text, responsive header CSS and Playwright layout checks.

## Trade-offs
The white background and gray shadow paths were omitted for contrast. The tagline is proportionally larger than the original. Up to 420px the consultation label wraps and the floating header uses smaller corners to keep the artwork over navy.

## Verification and recovery
Docker verification passed lint, types, 12 Vitest tests and production build. Chromium passed 13 of 16 checks including layout and accessibility. Both hero comparisons changed only in the header and await baseline approval. The services deep-link test timed out twice. Checked normal and scrolled headers at 320, 390, 391, 901, 1201 and 1440px. Revert the wordmark, SiteNav, globals.css and layout test together to restore the previous header.
