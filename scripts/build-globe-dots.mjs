// Run after public/geo/nepal.json changes: node scripts/build-globe-dots.mjs
// Precompute land samples and the Nepal outline so the browser only projects points.
import fs from "node:fs";
import { createRequire } from "node:module";
import { geoArea, geoContains } from "d3-geo";
import { feature } from "topojson-client";

const require = createRequire(import.meta.url);
const RAD = Math.PI / 180;
const round = (value) => Math.round(value * 10000) / 10000;
const flatten = (points) => points.flatMap(([lng, lat]) => [round(lng), round(lat)]);

function sample(geo, south, north, west, east, step) {
  const points = [];
  for (let lat = south; lat <= north; lat += step) {
    const longitudeStep = step / Math.max(Math.cos(lat * RAD), 0.2);
    for (let lng = west; lng <= east; lng += longitudeStep) {
      if (geoContains(geo, [lng, lat])) points.push([lng, lat]);
    }
  }
  return points;
}

function getNepalPolygon(collection) {
  const geometry = collection.features[0].geometry;
  const rings = geometry.type === "Polygon"
    ? [geometry.coordinates[0]]
    : geometry.coordinates.map((polygon) => polygon[0]);
  let ring = rings.sort((a, b) => b.length - a.length)[0];
  let polygon = { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [ring] } };
  if (geoArea(polygon) > 2 * Math.PI) {
    ring = [...ring].reverse();
    polygon = { ...polygon, geometry: { type: "Polygon", coordinates: [ring] } };
  }
  return polygon;
}

const topo = JSON.parse(fs.readFileSync(require.resolve("world-atlas/land-110m.json"), "utf8"));
const land = feature(topo, topo.objects.land);
const collection = JSON.parse(fs.readFileSync("public/geo/nepal.json", "utf8"));
const nepal = getNepalPolygon(collection);

let start = performance.now();
const worldPoints = sample(land, -58, 82, -180, 180, 2.5);
console.log(`world dots: ${worldPoints.length} in ${Math.round(performance.now() - start)} ms`);
start = performance.now();
const nepalPoints = sample(nepal, 26.2, 30.6, 79.9, 88.3, 0.09);
console.log(`Nepal dots: ${nepalPoints.length} in ${Math.round(performance.now() - start)} ms`);

const ring = nepal.geometry.coordinates[0].filter((_, index, points) => index % 2 === 0 || index === points.length - 1);
const output = {
  world: flatten(worldPoints),
  nepal: flatten(nepalPoints),
  ring: flatten(ring),
};
fs.writeFileSync("public/geo/globe-dots.json", JSON.stringify(output));
console.log(`wrote public/geo/globe-dots.json (${Math.round(fs.statSync("public/geo/globe-dots.json").size / 1024)} KB)`);
