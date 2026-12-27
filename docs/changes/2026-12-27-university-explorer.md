# 2026-12-27 — University explorer on the study destinations map
Branch `feature/where-can-you-study` → `develop`

## Before and why
Selecting a country zoomed the world map and highlighted one point. Jim requested interactive university locations for Australia, New Zealand and Canada while retaining the existing regional map and animation.

## Change and scope
Move the original regional data to `src/frontend/modules/home/content/destinations.ts`. Use the same eleven featured universities in the ribbon and the explorer via `content/universities.ts`. Each record carries one representative campus city, a local logo and an official website. The supplied Eduvion institute PDF lists all eleven on pages 1, 5, 7 and 8. This selection is not the full directory. The PDF was not added to the repository.

Reach still owns counters, region controls and swiping. DestinationAtlas uses the existing SVG and zoom transition. The three featured countries open cards and city markers with grouped counts. Select a grouped marker again to cycle schools. Desktop hover and focus connect the selected card to a marker. At 1100px and below, swipe the card or use arrows and dots. Return to the region to select another country. Other countries keep their original zoom and reset interaction.

## Trade-offs
City coordinates represent the area, not a specific campus entrance. Label offsets are hand-positioned to avoid collisions on small screens. Review offsets when changing the cities or artwork. Supporting more institutions will require reviewing list height and pagination. No new packages, map requests, backend changes or deployments. Compared with develop, gzipped homepage JS increased by 2,340 bytes and CSS by 1,015 bytes across unique static assets referenced by the HTML.

Representative city references from the universities
- Australia — [Sydney](https://www.sydney.edu.au/about-us/campuses/campus-locations.html), [UNSW](https://www.unsw.edu.au/study/your-future/where-is-unsw-sydney-located), [UTS](https://www.uts.edu.au/for-students/experience-uts/campus), [Swinburne](https://www.swinburne.edu.au/contact-us/) and [RMIT](https://www.rmit.edu.au/about/our-locations-and-facilities/locations/melbourne-city-campus).
- New Zealand — [Waikato](https://www.waikato.ac.nz/contact), [Canterbury](https://www.canterbury.ac.nz/about-uc/our-campus-and-environment) and [Massey](https://www.massey.ac.nz/study/study-on-campus/study-on-the-manawat%C5%AB-campus-in-palmerston-north/).
- Canada — [Toronto](https://www.utoronto.ca/university-life/campuses/st-george), [Victoria](https://www.uvic.ca/about-uvic/contact-us/index.php) and [McGill](https://www.mcgill.ca/popcentre/downtown-campus).

## Verification and recovery
Dev Container `npm run verify` passed lint, typecheck, 14 Vitest tests, production build and 30 Playwright tests. The six new cases cover grouped cities, focus, hover, reduced motion, accessibility, region reset, animations and Chromium touch gestures at 320, 375, 768 and 1024px. A fast swipe originally consumed the next tap. Claim horizontal motion within the card strip while keeping vertical scrolling native. Checked animated captures and adjusted New Zealand labels. All six reduced-motion homepage captures at 375, 768 and 1440px (default and CTA hover) were byte-identical to a clean build of develop at f4e7a92. No baselines changed. No physical device tests or outbound navigation. Revert the new map, card and data files with Reach, ribbon, CSS imports and tests to restore the original country-only view.
