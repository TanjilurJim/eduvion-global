# 2026-12-24 — Counselling, study options and funding
Branch `feature/landing-page` → `develop`

## Before and why
The home page introduced Eduvion briefly, but students could not explore study fields or see how to prepare for scholarship applications. The wireframe globe had no geographic reference.

## Change and scope
The page and study-options.tsx now present Why Eduvion Global, three example subject areas and a scholarship checklist. Copy draws on the supplied website brief. The About anchor is preserved. Hover or focus reveals examples and opening a card exposes a WhatsApp link. The footer uses the WhatsApp mark. Hero navigation adds section links and a rising fill. GSAP animates headings, lists, cards and the checklist. Reach animates the destination names and locates them on an equirectangular map with selectable zoom. Styles live in globals.css.

The landing-motion helper replays viewport entrances in both directions, animates FAQ rows and traces the campus icon. On large screens the Why Eduvion introduction sticks while each progress line fills with scroll distance. Short screens show all benefits. The checklist uses GSAP ScrambleTextPlugin on decorative duplicates to keep accessible text stable. The scholarship CTA shares the rising fill, and the WhatsApp CTA is green.

## Trade-offs
Business, computing and engineering are editorial examples pending confirmation. The brief supplies no popularity data, catalogue, award amounts or scholarship deadlines. Markers represent approximate locations within each country. The local world.svg was generated from Natural Earth 1:110m via world-atlas, topojson-client and d3-geo. whatsapp.svg uses the Simple Icons WhatsApp path. Export tools stayed outside the app dependencies. Reduced motion leaves content visible without transitions. No new database, environment or deployment requirements.

## Verification and recovery
Use the container to run npm run lint, npm run build and npx tsc --noEmit. Check the contact button, regional swipe, map selection and keyboard course disclosure in Chromium. Verify WhatsApp URLs without sending a message. Revert the page, CSS, hero and reach changes together with the new study-options component and two SVG assets. No data migration is needed.
