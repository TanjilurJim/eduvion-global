# 2026-12-28 — Destination controls and Services guide
Branch `feature/destinations-menu` → `develop`

## Before and why
Country links and Search directory changed background on hover. Jim requested the same rising wave as the Explore link and a Services redesign using the existing visual language and motion.

## Change and scope
Use the shared waveBtn on all six guide controls. The active country keeps its navy resting state. Services retains the banner photo and all nine IDs, descriptions, and WhatsApp drafts. The new guide groups the services by planning stage and adds suggested preparation and discussion topics. ServiceIndex tracks visible panels and offers a compact selector on narrow or short screens. ServiceMotion uses the shared Lenis setup, banner entrance and parallax, scroll reveals and moving ribbon art. Share the homepage service artwork and the existing FAQ item. Keep the About jump links intact. No new packages, schema changes or external messages.

On desktop, Lenis previously used the wheel easing for sidebar clicks, covering 88% of a long jump in 320ms. The sidebar now handles plain anchor clicks with a cosine ease over 1.05–1.85 seconds depending on distance. The selected panel eases down to 35% opacity during travel and fades back in over 1.25 seconds. Its content also reveals more gently. Preserve fragment history and keyboard focus. The optional smoothScroll setup hook cleans up listeners and animations with the media context. Reduced motion, coarse pointers and modified clicks keep native navigation.

Migration Services is a separate section at /services#migration-services. The supplied website content lists admission, visa, education loans, insurance and transfers, which the catalogue already covers. Keep all nine student service anchors. The homepage, service introduction and desktop index link to a dedicated migration section with its own WhatsApp draft. Its scope follows the Eduvion company introduction, slide 2, and the existing About copy on initial orientation and referrals to authorised professionals.

## Trade-offs
The guide has a different order from the homepage cards. The shared catalogue owns names and IDs. Stage groupings, preparation notes and FAQs are editorial suggestions for Jim to review. The mobile selector needs JavaScript to jump, while the full sequence of panels and links renders on the server. Reduced motion keeps the content visible without animation.

## Verification and recovery
Inspected the desktop and mobile layouts at 320, 390, 980 and 1440px. Focused tests verified all nine links and WhatsApp draft parameters, desktop scrolling, mobile selection, FAQ activation and country wave behavior. The first accessibility run found a mismatch between visible WhatsApp text and link labels. Updated the labels to start with the visible text.

The wave test now waits for animation setup and passed three consecutive runs. Dev Container npm run verify passed lint, types, 14 unit tests, production build and 49 of 51 browser tests including accessibility. The two known homepage screenshot differences at 390 and 1440px remain for review. Jim requested retaining both baselines.

The timing regression test failed against the prior movement and passed after the change. Checked adjacent, distant and reverse jumps in local Chromium at 1440px, including their final 118px top offset.

Migration checks covered homepage and mobile navigation, the desktop shortcut, enquiry text and accessibility. Limited the dark orange heading accent to light sections after the initial contrast check.

To undo, restore the previous Services page, guide, homepage card art, shared styles and destination controls together. Restore the banner motion to DestinationMotion before removing the shared helper. Remove the added service files and corresponding tests. No data recovery is needed.
