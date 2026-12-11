// The home page: shows the places that fit the visitor's break, as a list
// and on the map, and updates both whenever a control changes.
//
// The rules (what fits, nearest first) live in walking.js and are tested
// there; this file only reads the controls and draws the results.

import { placesThatFit, availableMinutes, tripMinutes, EATING_MINUTES } from "./walking.js";

// ---------- What the page gave us ----------

// The place details and start points, written into the page when it was built.
const data = JSON.parse(document.getElementById("home-data").textContent);
// The walking minutes from every start point to every place, worked out
// when the site was built.
const times = await fetch(data.timesUrl).then((response) => response.json());

const controls = {
  break: document.getElementById("break"),
  keepEat: document.getElementById("keep-eat"),
  start: document.getElementById("start"),
};
const breakShown = document.getElementById("break-shown");
const heading = document.getElementById("results-heading");
const list = document.getElementById("results");
const notToday = document.getElementById("not-today");

// ---------- A small helper for making page elements ----------

// el("span", { class: "num" }, "1") makes <span class="num">1</span>.
// Text is always added as text, never as HTML, so nothing in a name can
// break the page.
function el(tag, attributes = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, value);
  }
  for (const child of children) {
    if (child !== null && child !== undefined) element.append(child);
  }
  return element;
}

// ---------- The map ----------

const map = L.map("map", { scrollWheelZoom: false, zoomControl: false });
L.control.zoom({ position: "topright" }).addTo(map);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);

// All the squares on the map, cleared and redrawn on every change.
const markers = L.layerGroup().addTo(map);

// A square map marker: red with a number for places that fit, small and
// grey-edged for places that do not, black "YOU" for the start point.
function square(text, kind, size) {
  return L.divIcon({
    className: "",
    html: `<div class="sq ${kind}" style="width:${size}px;height:${size}px">${text}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function popup(place, detail) {
  return el("div", {}, el("a", { href: place.url }, place.name), el("br"), detail);
}

// Frame the start point and every place. On wide screens the list panel
// covers the left of the map, so leave room for it there. If the bottom of
// the map is below the edge of the screen, keep the places above that edge.
function frameMap(start) {
  const points = [[start.lat, start.lon], ...data.places.map((p) => [p.lat, p.lon])];
  const wide = window.matchMedia("(min-width: 761px)").matches;
  const mapBox = map.getContainer().getBoundingClientRect();
  const panelBox = document.querySelector(".results-panel").getBoundingClientRect();
  const left = wide ? panelBox.right - mapBox.left + 40 : 30;
  const belowScreen = wide ? Math.max(0, mapBox.bottom - window.innerHeight) : 0;
  map.fitBounds(L.latLngBounds(points), {
    paddingTopLeft: [left, 40],
    paddingBottomRight: [40, 40 + belowScreen],
    maxZoom: 17,
  });
}

function drawMap(start, fitting, notFitting) {
  markers.clearLayers();
  for (const place of notFitting) {
    L.marker([place.lat, place.lon], { icon: square("", "far", 14), title: place.name })
      .bindPopup(popup(place, `Needs ${place.neededMinutes} min`))
      .addTo(markers);
  }
  fitting.forEach((place, i) => {
    L.marker([place.lat, place.lon], { icon: square(i + 1, "", 28), title: place.name, zIndexOffset: 100 })
      .bindPopup(popup(place, `${place.walkMinutes} min walk each way`))
      .addTo(markers);
  });
  L.marker([start.lat, start.lon], { icon: square("YOU", "you", 34), title: `Start: ${start.name}`, zIndexOffset: 200 })
    .addTo(markers);
}

// ---------- The list ----------

function headingText(fitting, available) {
  if (data.places.length === 0) return "No places yet";
  if (available === 0) return "No time to walk once you keep 15 minutes to eat";
  if (fitting.length === 0) return `Nothing fits in ${available} minutes`;
  const count = fitting.length === 1 ? "1 place" : `${fitting.length} places`;
  return [el("em", {}, count), ` ${fitting.length === 1 ? "fits" : "fit"} in ${available} minutes`];
}

function listItem(place, number) {
  const details = [place.era, `${place.visitMinutes} min there`, `${place.spareMinutes} to spare`]
    .filter(Boolean)
    .join(" · ");
  return el(
    "li",
    {},
    el("span", { class: "num" }, String(number)),
    place.photo ? el("img", { src: place.photo, alt: "" }) : el("span", { class: "no-photo" }),
    el("span", {}, el("a", { class: "name", href: place.url }, place.name), el("span", { class: "meta" }, details)),
    el("span", { class: "end" }, el("b", {}, String(place.walkMinutes)), "min each way")
  );
}

function drawList(fitting, notFitting, available) {
  heading.replaceChildren(...[headingText(fitting, available)].flat());
  list.replaceChildren(...fitting.map((place, i) => listItem(place, i + 1)));
  list.hidden = fitting.length === 0;

  // The nearest misses: the three places that would need the least extra
  // time, then a count of the rest (they are all on the map).
  const shown = notFitting.slice(0, 3);
  const others = notFitting.length - shown.length;
  notToday.hidden = notFitting.length === 0;
  const parts = shown.flatMap((place, i) => [
    i === 0 ? "" : " · ",
    el("b", {}, place.name),
    ` needs ${place.neededMinutes} min`,
  ]);
  const rest = others > 0 ? `, and ${others} more on the map.` : ".";
  notToday.replaceChildren("Not today: ", ...parts, rest);
}

// ---------- Putting it together ----------

let shownStartId = null;

function update() {
  const breakMinutes = Number(controls.break.value);
  const keepEat = controls.keepEat.checked;
  const start = data.startPoints.find((s) => s.id === controls.start.value);
  const timesFromStart = times[start.id] ?? {};
  const available = availableMinutes(breakMinutes, keepEat);

  breakShown.replaceChildren(String(breakMinutes), el("small", {}, "min"));

  const fitting = placesThatFit(data.places, timesFromStart, breakMinutes, keepEat);
  const fittingSlugs = new Set(fitting.map((p) => p.slug));
  const notFitting = data.places
    .filter((p) => !fittingSlugs.has(p.slug) && timesFromStart[p.slug] !== undefined)
    .map((p) => ({ ...p, neededMinutes: tripMinutes(timesFromStart[p.slug], p.visitMinutes) + (keepEat ? EATING_MINUTES : 0) }))
    .sort((a, b) => a.neededMinutes - b.neededMinutes || a.name.localeCompare(b.name, "en-GB"));

  drawList(fitting, notFitting, available);
  drawMap(start, fitting, notFitting);

  // Only move the map when the start point changes, so it stays still
  // while the visitor drags the slider.
  if (start.id !== shownStartId) {
    frameMap(start);
    shownStartId = start.id;
  }
}

controls.break.addEventListener("input", update);
controls.keepEat.addEventListener("change", update);
controls.start.addEventListener("change", update);
update();
