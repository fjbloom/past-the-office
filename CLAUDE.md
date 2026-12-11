# Past the Office: project guide

Read `SPEC.md` first. It is the plan. This file is how to work on it.

## What this is

A static website that tells City of London workers which pieces of history they can see on a lunch break. The visitor picks a start point and a break length, and sees which places fit. Each place has the owner's own photos and personal note. Working name: Past the Office. Strapline: "City of London history for your lunch break".

## How to work with me

- I am building a website for the first time. Explain choices in plain English, and say why.
- Work in small steps. After each change, tell me what to look at on screen to check it.
- Ask before adding a dependency, a paid service, or anything that deletes files.
- Choose the simplest framework that does the job, record the choice at the bottom of this file, and keep the code readable. I must be able to explain how it works.
- Commit often with clear messages.
- Write tests for the walking-time and "does it fit" logic. Everything else can be checked by eye.
- Never invent facts. History in the place files is a draft until `factsChecked: true`. If you are unsure of a fact, a coordinate, an opening time or a price, say so and mark it in the file.
- The notes and photos are mine. Never write my personal notes for me, and never add photos I did not provide. Leave `## Your note` empty unless I give you the text.

## Content

- Each place is one Markdown file in `content/places/`, with the fields in `content/places/_template.md`. Files starting with `_` are not places.
- Photos go in `public/images/places/<slug>/`. Every photo needs a description (`alt`) in the place file.
- Start points are in `content/start-points.json`.
- A place with `status: draft` is never shown on the live site.
- All coordinates so far are approximate. They must be checked against the real map before launch (`coordinatesChecked`).

## Walking times and fitting

- Walking speed 80 metres a minute (about 4.8 km/h). Real route is estimated as straight-line distance plus 25%.
- Times between every start point and every place are worked out once and stored in a file, not on every page view.
- A place fits if: walk there + visit minutes + walk back is no more than the break. If the visitor chooses to keep 15 minutes to eat, subtract 15 from the break first.
- Round each walk to whole minutes, minimum 1.
- Lunch slider: 15 to 90 minutes in steps of 5. Default 45.
- Version 1 is one place per break. List fitting places nearest first. Multi-stop routes come later.

## Design: "Street furniture"

The look of the City's own street signs: black on white, one red, a plain sans-serif, bold numbers for minutes. Modern and confident, about the City today with its history in it. Rocque's 1746 map appears only quietly, in the header and footer. This replaced "The Plate" (an old-print look) on 2026-12-09 because that looked generic. The tokens below are the source of truth; `public/styles/site.css` has them at the top.

| Token | Value |
| --- | --- |
| White (sign plates, panels) | `#FFFFFF` |
| Ground (the page) | `#F1F0EC` |
| Black (text, edges, header band) | `#141414` |
| Grey (secondary text) | `#5A5A5A` |
| Red (numbers, pins, highlights) | `#B3121F` |
| Line (thin dividers only, never text) | `#CFCDC6` |
| Font | Barlow, 400 and 700 (and 400 italic) |

- Sign plate: the site name, and each place's short name, on a white plate with a black line just inside the edge. The site sign carries the postcode district "EC2".
- Header: a black band with Rocque's map of the City as faint pale lines. Footer: a matching black band with Rocque's map by the river as faint pale lines, the "independent site" line and credits. The page starts and ends with the black band, so the light street map never runs into a second light map.
- Lists: red numbered squares, the place's lead photo, and the walking time as a big figure on the right. Labels are small, uppercase and spaced out.
- Map: OpenStreetMap streets turned grey and faint, red numbered squares for places, a black "YOU" square for the start point, the list on a white panel over the map.
- Photos are shown plain, without frames.
- Never use the City of London's crest, dragons or coat of arms, TfL's roundel or font, or the A–Z's look. The site must not look official.
- Desktop first (the likely moment of use is around 11am at a desk), but the phone layout must be fully finished: stacked layout, big tap targets, no horizontal scroll.
- Single light look. No dark mode in version 1.
- Avoid: stock imagery, gradients, emoji, rounded soft-shadow cards, generic hero sections, anything that looks like a template.
- Consider hosting the fonts on the site itself, to avoid third-party requests.
- Accessibility: keyboard use, visible focus, text contrast of at least 4.5 to 1, descriptions on all photos.

## Map

- Leaflet with OpenStreetMap data. Show the OpenStreetMap attribution.
- Style the map to match the street-furniture look (see Design). Before launch, move from OpenStreetMap's own tile servers to a tile service whose terms allow a public site.
- Rocque 1746: the scan in use is "John Rocque's map of London and Westminster, 1746 low res.jpg" on Wikimedia Commons, from the Library of Congress, marked public domain. A full "1746 / Today" map layer is still a later option.

## Out of scope for version 1

Accounts, logins, a database, ads, paid features, multi-stop routes, "open now", postcode search, themes. A small "buy me a coffee" style donation link for running costs is fine.

## Definition of done for version 1

12 to 15 published places with my notes and photos, checked facts and coordinates, works on phone and desktop, passes a basic accessibility check, live on free hosting.

## Decisions log

Add each decision here as it is made, with the date.

- 2026-10-29 Project folder: `C:\Users\frede\Projects\past-the-office`, outside OneDrive, because OneDrive syncing can damage git's internal files. GitHub will be the backup.
- 2026-10-29 Version control: git, main branch `main`. Text files stored with LF line endings (`.gitattributes`).
- 2026-10-29 Framework: Eleventy 3 (`@11ty/eleventy`). It turns the Markdown place files into plain HTML pages, with no code running in the visitor's browser beyond the map. Pages, places and layouts live in `content/` (layouts in `content/_includes/`); the built site goes to `_site/`; anything in `public/` is copied across as it is. `npm start` runs a local preview at http://localhost:8080, `npm run build` builds once.
- 2026-10-29 Styles: one stylesheet, `public/styles/plate.css`, with the design tokens as CSS variables at the top. Fonts are self-hosted in `public/fonts/` (Latin character set only, SIL Open Font License, licence files alongside), taken from the Fontsource packages. `/style-sample/` shows every style for checking by eye; it is built by `npm start` only, never for the live site.
- 2026-10-29 Place pages: each place file becomes `/places/<file name>/`, using `content/_includes/place.njk`. Only places with `status: published` go into the live build (`npm run build`); the local preview shows every place, with a draft notice listing what is still unchecked. The rule is the "drafts" preprocessor in `eleventy.config.js`.
- 2026-10-29 Hosting: GitHub Pages, from the public repository https://github.com/fjbloom/past-the-office. Every push to `main` runs `.github/workflows/deploy.yml`, which builds the site (drafts left out) and publishes it to https://fjbloom.github.io/past-the-office/. Because the site sits in a sub-folder there, the workflow sets `PATH_PREFIX` and Eleventy adds it to every link; in the stylesheet, use relative paths (`../fonts/...`). Commits use the GitHub noreply email.
- 2026-10-30 Photos: originals are kept outside the project, in `Pictures\past-the-office-originals\<place>\`, never in git (the repository is public and phone photos carry GPS location). `npm run photos` runs `scripts/prepare-photos.ps1`, which makes upright copies at most 1600 pixels on the longest side, with all hidden data removed, in `public/images/places/<place>/`. It uses Windows' own image tools, so no extra dependency.
- 2026-12-09 Design: changed from "The Plate" to "Street furniture" (mock-up A, compared against two other directions in `content/mockups/`, local preview only). New stylesheet `public/styles/site.css`; the old `plate.css` is no longer used. Font: Barlow (SIL Open Font License, from the Fontsource package), self-hosted in `public/fonts/`.
- 2026-12-09 Rocque crops: the scan is kept outside the project in `Pictures\past-the-office-rocque\` (not in the photo originals folder, so `npm run photos` ignores it). `scripts/prepare-rocque.ps1` cuts two grey strips from it into `public/images/rocque/`.
- 2026-12-09 Map library: Leaflet 1.9 (`leaflet` package). Eleventy copies its files to `/vendor/leaflet/`, so the site serves it itself.
- 2026-12-11 Walking times: the rules (walk minutes, fitting, nearest first) are in one file, `public/scripts/walking.js`, used both when building and later in the browser. `content/walking-times.11ty.js` works out every start point → place walk when the site is built and writes `/walking-times.json`, so moving a pin updates the times by itself. Tests are in `tests/`, run with `npm test` (Node's own test runner, no extra dependency). A fit uses `visitMinutes`; `quickMinutes` is not used for fitting yet.
- 2026-12-11 Home page: built from mock-up A. `content/index.njk` holds the controls and writes the place details into the page; `public/scripts/home.js` draws the list and the Leaflet map and redraws them when a control changes. On desktop the map is one screen tall and stays in view while the list scrolls over it; on a phone the map sits above the list. "Not today" shows the three nearest misses only. The start points reach templates as `startPoints` (added in `eleventy.config.js`). Without JavaScript the page shows a plain list of all places. Addresses inside the page's data use the `htmlBaseUrl` filter so they work in the GitHub Pages sub-folder.
- 2026-12-11 Tidy-up: the design mock-ups (`content/mockups/` and their `mock-*.njk` parts) and the old `plate.css` were deleted now that the real home page replaces them. They remain in git history (before commit "Remove the design mock-ups and plate.css").
- 2026-12-11 Coordinates: 16 places moved to their OpenStreetMap positions (each file names the feature). To check a place by eye, open `/fix-pins/` in the local preview (never on the live site), drag the square to the spot to stand, copy the two lines into the place file and set `coordinatesChecked: true`.
- 2026-12-11 Footer: changed from a grey Rocque strip on white to a black band matching the header. The grey strip sat straight under the grey street map on the home page and the two blurred together.
- 2026-12-11 About page: `content/about.njk`, linked from the header, the footer and under the home list. Its walking numbers come from `walking.js` (as the `walking` data in `eleventy.config.js`), so it always matches the calculation. "Who made this" is the `madeBy` line at the top of the file, for the owner to write; while empty it is left off the live site.
- 2026-12-11 Photos licence: the owner's photos may be reused under CC BY 4.0 (credit Past the Office, link back), stated on the About page and in `README.md`. Avoid photos with strangers' faces clearly visible.
- 2026-12-11 Tab icon: a small sign plate (white, black line inside the edge, red "P"), `public/favicon.svg`, with PNG copies made by `scripts/make-icons.ps1`. A white "P" on a coloured square was rejected because it reads as a parking sign. Page not found: `content/404.njk`, built as `/404.html`, which GitHub Pages shows for any wrong address.
- Domain: not bought; wait until the site is nearly ready.
