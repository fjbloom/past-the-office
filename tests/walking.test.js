// Tests for the walking-time and "does it fit" rules in public/scripts/walking.js.
// Run with: npm test
// These use Node's own test runner, so nothing extra needs installing.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  distanceMetres,
  walkMinutes,
  availableMinutes,
  tripMinutes,
  spareMinutes,
  fits,
  placesThatFit,
  walkingTable,
} from "../public/scripts/walking.js";

// Two points due north–south of each other. One degree of latitude is
// about 111,195 metres, so 0.001 degrees is about 111 metres.
const here = { lat: 51.5, lon: -0.09 };
const north = (degrees) => ({ lat: 51.5 + degrees, lon: -0.09 });

test("distance between the same point is zero", () => {
  assert.equal(distanceMetres(here, here), 0);
});

test("distance matches a known length of latitude", () => {
  // 0.01 degrees of latitude is about 1,112 metres.
  assert.ok(Math.abs(distanceMetres(here, north(0.01)) - 1112) < 1);
});

test("distance is the same in both directions", () => {
  const bank = { lat: 51.5133, lon: -0.0886 };
  const stPauls = { lat: 51.5146, lon: -0.0973 };
  assert.equal(distanceMetres(bank, stPauls), distanceMetres(stPauls, bank));
});

test("walk adds a quarter for the route and walks 80 metres a minute", () => {
  // 0.008 degrees ≈ 890 m straight, ≈ 1,112 m by route, ≈ 13.9 minutes → 14.
  assert.equal(walkMinutes(here, north(0.008)), 14);
});

test("walk rounds to the nearest whole minute", () => {
  // ≈ 400 m straight, 500 m by route, 6.25 minutes → 6.
  assert.equal(walkMinutes(here, north(0.0036)), 6);
  // ≈ 433 m straight, ≈ 541 m by route, ≈ 6.8 minutes → 7.
  assert.equal(walkMinutes(here, north(0.0039)), 7);
});

test("a walk is never less than 1 minute", () => {
  assert.equal(walkMinutes(here, here), 1);
  assert.equal(walkMinutes(here, north(0.0001)), 1);
});

test("keeping time to eat takes 15 minutes off the break", () => {
  assert.equal(availableMinutes(45, false), 45);
  assert.equal(availableMinutes(45, true), 30);
});

test("time available never goes below zero", () => {
  assert.equal(availableMinutes(15, true), 0);
});

test("a trip is the walk there, the visit and the walk back", () => {
  assert.equal(tripMinutes(7, 15), 29);
});

test("a place that exactly fills the break fits", () => {
  // 10 + 25 + 10 = 45
  assert.equal(fits(10, 25, 45, false), true);
  assert.equal(spareMinutes(10, 25, 45, false), 0);
});

test("one minute over does not fit", () => {
  // 10 + 26 + 10 = 46
  assert.equal(fits(10, 26, 45, false), false);
  assert.equal(spareMinutes(10, 26, 45, false), -1);
});

test("keeping time to eat can stop a place fitting", () => {
  // 8 + 15 + 8 = 31: fits in 45, not in 45 − 15 = 30.
  assert.equal(fits(8, 15, 45, false), true);
  assert.equal(fits(8, 15, 45, true), false);
});

test("places that fit are listed nearest first, with walk and spare minutes", () => {
  const places = [
    { slug: "monument", name: "Monument", visitMinutes: 30 },
    { slug: "guildhall", name: "Guildhall", visitMinutes: 15 },
    { slug: "royal-exchange", name: "Royal Exchange", visitMinutes: 15 },
  ];
  const times = { monument: 9, guildhall: 2, "royal-exchange": 5 };

  const result = placesThatFit(places, times, 45, false);

  // Monument: 9 + 30 + 9 = 48, too long for 45.
  assert.deepEqual(
    result.map((p) => [p.slug, p.walkMinutes, p.spareMinutes]),
    [
      ["guildhall", 2, 26],
      ["royal-exchange", 5, 20],
    ]
  );
});

test("places at the same distance are listed by name", () => {
  const places = [
    { slug: "b", name: "St Vedast", visitMinutes: 5 },
    { slug: "a", name: "Old Jewry", visitMinutes: 5 },
  ];
  const result = placesThatFit(places, { a: 3, b: 3 }, 45, false);
  assert.deepEqual(result.map((p) => p.name), ["Old Jewry", "St Vedast"]);
});

test("nothing fits in a very short break", () => {
  const places = [{ slug: "a", name: "A", visitMinutes: 5 }];
  assert.deepEqual(placesThatFit(places, { a: 1 }, 15, true), []);
});

test("a place with no stored time is left out rather than guessed", () => {
  const places = [{ slug: "new-place", name: "New place", visitMinutes: 5 }];
  assert.deepEqual(placesThatFit(places, {}, 90, false), []);
});

test("the table has a time from every start point to every place", () => {
  const starts = [
    { id: "s1", ...here },
    { id: "s2", ...north(0.008) },
  ];
  const places = [{ slug: "p", ...north(0.008) }];
  assert.deepEqual(walkingTable(starts, places), {
    s1: { p: 14 },
    s2: { p: 1 },
  });
});
