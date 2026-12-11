// Builds /walking-times.json: the walking minutes from every start point to
// every place, worked out once when the site is built, so the visitor's
// browser only has to look them up.
//
// Because it is rebuilt with the site, moving a place's pin or adding a
// place updates the times automatically. Drafts are left out of the live
// build like everything else (see the "drafts" rule in eleventy.config.js).

import { readFileSync } from "node:fs";
import { walkingTable } from "../public/scripts/walking.js";

export const data = {
  permalink: "/walking-times.json",
  eleventyExcludeFromCollections: true,
  // Wait until the list of places is ready before building this file.
  eleventyImport: { collections: ["places"] },
};

export function render({ collections }) {
  const { startPoints } = JSON.parse(readFileSync("content/start-points.json", "utf8"));
  const places = collections.places.map((place) => ({
    slug: place.page.fileSlug,
    lat: place.data.lat,
    lon: place.data.lon,
  }));
  return JSON.stringify(walkingTable(startPoints, places), null, 2);
}
