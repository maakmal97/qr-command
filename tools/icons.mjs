/* icons.mjs - the app's own icon set, drawn on Ambient (since 17 Dec 2026, his pick "Glass").
 *
 *   node tools/icons.mjs          the six icons below
 *
 * Writes favicon-tab (64), favicon-32, apple-touch-icon (180), icon-192, icon-512 and icon-maskable-512 into public/.
 * Run by hand when the icon changes, like vectorise.mjs; the build does not touch them. One drawing at every size: the
 * eye of a QR code, the one shape that says "code" at sixteen pixels, in white on a disc of Ambient's glass over
 * Lagoon's mesh (the `.amb-mesh` recipe in ambient.css: three radial gradients over the mood's base, Lagoon's dark
 * tokens of Ambient 0.7.57). The same recipe draws Salt Counter, Salt Admin and Salt Desk in salt-command's
 * tools/app-icons.mjs, each over its own mood. The mark stands inside the central circle of 40 per cent of the side,
 * the zone Android keeps under any mask, so the maskable icon is the same drawing. The tab's (his word of 24 Oct 2026:
 * no black ground) is the mark larger with no disc, on a tile whose corners are round and clear.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createCanvas, loadImage } from "@napi-rs/canvas";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PUB = path.resolve(HERE, "..", "public");
const S = 512, C = 256;
const LAGOON = ["#1b2d4d", "#1b7a9a", "#00881b", "#008560"];   // --amb-d-base, --amb-d-mesh-1, -2, -3

function svg(tab) {
  const [base, m1, m2, m3] = LAGOON, id = tab ? "t" : "h";
  const rg = (n, cx, cy, rx, ry, col, a, b) => `<radialGradient id="${id}${n}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${cx} ${cy}) scale(${rx} ${ry})"><stop offset="${a}" stop-color="${col}"/><stop offset="${b}" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
  const sw = tab ? 60 : 40, k = tab ? 1.15 : 0.9;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}"><defs>`
    + rg("a", 0, S * 0.58, S * 0.98, S * 0.86, m1, 0.16, 0.8) + rg("b", S, 0, S * 0.74, S * 0.8, m2, 0.14, 0.78) + rg("c", S * 0.64, S * 0.48, S * 0.5, S * 0.5, m3, 0, 0.74)
    + `<linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity=".08"/></linearGradient></defs>`
    + `<rect width="${S}" height="${S}" fill="${base}"/><rect width="${S}" height="${S}" fill="url(#${id}a)"/><rect width="${S}" height="${S}" fill="url(#${id}c)"/><rect width="${S}" height="${S}" fill="url(#${id}b)"/>`
    + (tab ? "" : `<circle cx="256" cy="256" r="178" fill="#fff" fill-opacity=".16" stroke="url(#${id}r)" stroke-width="5"/>`)
    + `<g transform="translate(${C} ${C}) scale(${k}) translate(${-C} ${-C})" fill="#fff" stroke="#fff" stroke-linecap="round" stroke-linejoin="round">`
    + `<rect x="150" y="150" width="212" height="212" rx="44" fill="none" stroke-width="${sw}"/><rect x="214" y="214" width="84" height="84" rx="18" stroke="none"/></g></svg>`;
}

async function draw(size, tab) {
  const img = await loadImage(Buffer.from(svg(tab)));
  const cv = createCanvas(size, size), g = cv.getContext("2d");
  if (tab) { g.beginPath(); g.roundRect(0, 0, size, size, size * 0.22); g.clip(); }
  g.drawImage(img, 0, 0, size, size);
  return cv.toBuffer("image/png");
}

const out = [
  ["favicon-tab.png", 64, true],
  ["favicon-32.png", 32, true],
  ["apple-touch-icon.png", 180, false],
  ["icon-192.png", 192, false],
  ["icon-512.png", 512, false],
  ["icon-maskable-512.png", 512, false],
];
for (const [name, size, tab] of out) {
  fs.writeFileSync(path.join(PUB, name), await draw(size, tab));
  console.log("  wrote " + name);
}
