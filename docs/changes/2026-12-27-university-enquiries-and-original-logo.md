# 2026-12-27 — Featured universities, WhatsApp enquiries and original logo
Branch `feature/where-can-you-study` → `develop`

## Before and why
The three-country explorer only linked to university websites. The owner requested a geographically varied sample from the institute list, direct enquiries and the supplied Eduvion artwork in place of the reconstructed wordmark.

## Change and scope
Use the supplied institute PDF (pages 1, 5–8 and 11) for selection. Keep the same 11 logos in the ribbon. The explorer features Australia (9), New Zealand (5), Canada (6), Malaysia (4) and Singapore (4). Singapore joins the Asia tab for 14 destinations. The other nine destinations keep their existing map interactions and offer a country enquiry. The PDF contains no country-specific university list for those destinations.

Keep the official website link and give each card a separate, prefilled WhatsApp link. Add the country enquiry below the map and share the existing footer wave effect. No message is sent by the website. Constrain long desktop lists, keep selection visible, and preserve touch swiping and motion preferences. No backend or package changes.

The navbar displays the owner's original 1 (1).png as public/landing/eduvion-global.png. The source is opaque RGB. CSS frames the artwork inside the existing header and an SVG alpha filter removes white at display time, with a light shadow for contrast. The original file is byte-identical and has no new alpha channel. Jim approved replacing the two hero baselines with the logo background transparent. Differences were confined to the navbar logo area.

## Trade-offs
The list reflects geographic spread and prominence, not a ranking or proof of a current agreement. New institutions have plain text labels until approved marks are available. Markers show representative cities, not exact addresses. The original PNG has fine lettering that is small in the mobile navbar.

Additional campus references supplement the [original explorer note](2026-12-27-university-explorer.md).
- Australia — [Brisbane](https://about.uq.edu.au/campuses-facilities/campuses-locations/st-lucia), [Perth](https://www.uwa.edu.au/about/Locations), [Adelaide](https://www.adelaideuni.edu.au/content/dam/adelaideuniversity/documents/study/pdfs/study-at-adelaide-university-regional.pdf#page=32), [Canberra](https://www.anu.edu.au/about/campuses-facilities/acton-campus)
- New Zealand — [Auckland](https://www.auckland.ac.nz/en/on-campus/our-campuses/campus-locations0/city-campus.html), [Dunedin](https://www.otago.ac.nz/humanresources/join-otago/about/locations/the-dunedin-campus)
- Canada — [Edmonton](https://www.ualberta.ca/en/campus-life/our-campuses/north-campus.html), [Winnipeg](https://www.umanitoba.ca/about-um), [Halifax](https://www.dal.ca/about/campus-locations/halifax.html)
- Malaysia — [UTM](https://admission.utm.my/faqs/), [Monash](https://mumshop.monash.edu.my/), [Swinburne](https://www.swinburne.edu.my/study/life-at-swinburne/sarawak-campus-malaysia/), [Curtin](https://curtin.edu.my/about/our-campus/)
- Singapore — [NUS](https://www.nus.edu.sg/contact/), [NTU](https://www.ntu.edu.sg/about-us/discover-ntu), [SMU](https://www.smu.edu.sg/about/facilities/campus-development), [SUTD](https://www.sutd.edu.sg/)

## Verification and recovery
Nine focused Playwright tests passed after fixing an accessible-name mismatch on enquiry links. Inspected URL parameters locally without contacting WhatsApp. Checked rendered headers and map panels in Chromium. Revert the data, components, styles, logo and corresponding tests and snapshots together to restore the earlier explorer. No schema changes or deployment.

Updated the Asia reset test to require all four markers after adding Singapore. Final Dev Container verification logs show lint, type checking, 14 unit tests, production build and 33 browser tests passed. The host wrapper exited before printing the last summary, so the Playwright total was confirmed in .verification/test-e2e.log. Mobile and tablet checks used browser emulation.
