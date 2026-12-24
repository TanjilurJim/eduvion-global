# 2026-12-24 — Study abroad landing page
Branch `feature/landing-page` → `develop`

## Before and why
The starter route advertised Next.js. Students needed a way to explore destinations, understand counselling and reach the Gulshan office.

## Change and scope
The App Router home page, layout, favicon and global styles now use Eduvion branding. Hero and Reach are client components. Universities and Graduation render on the server. The journey and contact copy render on the server. Contact details come from the supplied website document and company introduction. WhatsApp opens a draft with the selected country. No enquiry is stored. No database, infrastructure or deployment changes.

The layout imports Urbanist and its italic face locally through Fontsource. The hero uses 100 weight with 400 italic emphasis. Navigation links animate an underline for hover and keyboard focus. Each destination redraws a different decorative SVG trail and symbol. Reduced motion keeps the illustration static and switches the underline instantly.

Reach displays GSAP counters from the 13 destinations and four regions in slide 5 of the company introduction, plus the six steps in the website brief. Update regions and steps at source, or replace figures in reach.tsx with verified business metrics. The page adds practical student questions. Graduation renders an original animated skyline with reduced-motion support. The navbar overlays the hero with a transparent white and orange SVG adapted from the supplied trace. A translucent navy background maintains contrast on scroll. The logo carousel loops with hover pause and a static reduced-motion layout. The useSwipe hook supports horizontal pointer gestures in both the hero and regional guide. Buttons remain available for keyboard navigation.

The hero uses inline cap, arrow and plane icons. The fixed back-to-top link follows the floating header state. Decorative globe markers count countries in the selected region, without geographic precision.

## Trade-offs
GSAP and its React hook add client JavaScript for parallax and scroll state. Native sticky cards preserve normal scrolling. Short screens and reduced motion use a static list. Reduced motion stops the footer and counter animations. Content is local pending CMS integration. Lenis uses the GSAP ticker for desktop wheel smoothing while preserving native document layout for sticky cards. Touch scrolling stays native. Reduced motion disables smoothing and shows a static university grid.

Confirm image usage and institution branding before publication. The institute PDF establishes inclusion only. The eleven marks in public/landing came from these university websites.

- https://www.sydney.edu.au/content/dam/icons/logos/logo-usyd-dark.svg
- https://www.unsw.edu.au/content/dam/images/graphics/logos/unsw/unsw_0.png
- https://www.swinburne.edu.au/content/dam/media/brand/logo-long-full.svg
- https://www.uts.edu.au/globalassets/resizer/restricted/media/all-pages-sitewide/header/restricteduts-logoheader.svg

The seven additional marks use local WebP exports. Toronto and Victoria use navy in place of white for contrast. Verify brand permissions before publishing.

- toronto https://www.utoronto.ca/themes/custom/bootstrap_uoft/logo.svg
- waikato https://www.waikato.ac.nz/_resources/themes/app/dist/icons/logo.svg
- canterbury https://www.canterbury.ac.nz/content/dam/uoc-restricted/logos/header-logo.svg
- victoria https://www.uvic.ca/assets/core-4-1/img/global-footer-logo.svg
- massey https://d2ub1k1pknil0e.cloudfront.net/media/images/massey-logo-light.width-600.webp
- mcgill https://www.mcgill.ca/sites/all/themes/moriarty/images/mcgill_crest.png
- rmit https://www.rmit.edu.au/content/dam/rmit/common-assets/logo/rmit-logo.png

Unsplash photo sources for local WebP assets

- Sydney https://images.unsplash.com/photo-1523482580672-f109ba8cb9be
- Day https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9
- Auckland https://images.unsplash.com/photo-1507699622108-4be3abd695ad
- London https://images.unsplash.com/photo-1513635269975-59663e0ac1ad
- Toronto https://images.unsplash.com/photo-1517935706615-2717063c2225

## Verification and recovery
Container terminal checks use `npm run lint`, `npm run build` and `npx tsc --noEmit`. Chromium checks cover 1440, 390 and 320 px, including reduced motion at 320 px. Verify the country link without sending a message. No automated test script exists in package.json.

Revert the landing page change and run `npm ci` in the container to restore the prior dependencies. No data rollback required.
