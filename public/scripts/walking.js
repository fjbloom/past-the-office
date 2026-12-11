// Walking times and the "does it fit in my break" rule.
//
// This one file is used in two places:
//   - at build time, to work out every start point → place walk once
//     (content/walking-times.11ty.js), and
//   - in the visitor's browser, to list the places that fit their break.
// Keeping the rules in one file means they can never disagree.
// The tests are in tests/walking.test.js (run them with: npm test).

// About 4.8 km/h.
export const WALK_METRES_PER_MINUTE = 80;

// Streets are not straight lines, so the real route is taken to be the
// straight-line distance plus a quarter.
export const ROUTE_FACTOR = 1.25;

// "Keep 15 minutes to eat" takes this much off the break.
export const EATING_MINUTES = 15;

// The lunch slider.
export const BREAK_MIN = 15;
export const BREAK_MAX = 90;
export const BREAK_STEP = 5;
export const BREAK_DEFAULT = 45;

const EARTH_RADIUS_METRES = 6371000;

// Straight-line distance in metres between two points, each { lat, lon }.
// This is the "haversine" formula: the standard way to measure distance
// on the curved surface of the Earth.
export function distanceMetres(a, b) {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const dLat = toRadians(b.lat - a.lat);
  const dLon = toRadians(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_METRES * Math.asin(Math.sqrt(h));
}

// Minutes to walk from a to b, one way: whole minutes, never less than 1.
export function walkMinutes(a, b) {
  const routeMetres = distanceMetres(a, b) * ROUTE_FACTOR;
  return Math.max(1, Math.round(routeMetres / WALK_METRES_PER_MINUTE));
}

// Minutes left for walking and visiting, once eating time is set aside.
export function availableMinutes(breakMinutes, keepTimeToEat) {
  const available = keepTimeToEat ? breakMinutes - EATING_MINUTES : breakMinutes;
  return Math.max(0, available);
}

// Walk there, the visit, and walk back.
export function tripMinutes(walk, visitMinutes) {
  return walk + visitMinutes + walk;
}

// Minutes to spare after the trip. Below zero means it does not fit.
export function spareMinutes(walk, visitMinutes, breakMinutes, keepTimeToEat) {
  return availableMinutes(breakMinutes, keepTimeToEat) - tripMinutes(walk, visitMinutes);
}

// A place fits if the whole trip is no more than the time available.
export function fits(walk, visitMinutes, breakMinutes, keepTimeToEat) {
  return spareMinutes(walk, visitMinutes, breakMinutes, keepTimeToEat) >= 0;
}

// The places that fit, nearest first.
//   places: [{ slug, name, visitMinutes, ... }]
//   timesFromStart: { [slug]: walk minutes } for the chosen start point
// Each place comes back with its walk and spare minutes added.
// Places at the same distance are listed by name, so the order never jumps about.
export function placesThatFit(places, timesFromStart, breakMinutes, keepTimeToEat) {
  return places
    .filter((place) => timesFromStart[place.slug] !== undefined)
    .map((place) => {
      const walk = timesFromStart[place.slug];
      return {
        ...place,
        walkMinutes: walk,
        spareMinutes: spareMinutes(walk, place.visitMinutes, breakMinutes, keepTimeToEat),
      };
    })
    .filter((place) => place.spareMinutes >= 0)
    .sort((a, b) => a.walkMinutes - b.walkMinutes || a.name.localeCompare(b.name, "en-GB"));
}

// Every start point → place walk, worked out once.
// Returns { [startId]: { [placeSlug]: minutes } }.
export function walkingTable(startPoints, places) {
  const table = {};
  for (const start of startPoints) {
    table[start.id] = {};
    for (const place of places) {
      table[start.id][place.slug] = walkMinutes(start, place);
    }
  }
  return table;
}
