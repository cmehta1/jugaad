/**
 * Original cast for the hero wall — four expressions everyone recognises,
 * drawn rather than photographed.
 *
 * These deliberately echo the *gestures* of well-known reaction memes (the
 * shrug, the deadpan stare, the delighted pair, the approving nod) without
 * being any real person: no likeness, no film still, nothing to take down.
 * Same flat vocabulary as scripts/motifs.mjs so the site reads as one hand.
 *
 *   node scripts/generate-meme-art.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = "public/meme";

const INK = "#17123A";
const CREAM = "#FFF8EC";

/** Warm, deliberately non-naturalistic skin tones. */
const SKIN = ["#E8A66B", "#C97F45", "#F0B784", "#B26B3A"];

const O = { stroke: INK, "stroke-width": 7, "stroke-linejoin": "round" };
const OT = { ...O, fill: "none", "stroke-linecap": "round" };

const attrs = (o) => Object.entries(o).map(([k, v]) => `${k}="${v}"`).join(" ");
const p = (d, o = {}) => `<path ${attrs({ d, ...o })}/>`;
const c = (cx, cy, r, o = {}) => `<circle ${attrs({ cx, cy, r, ...o })}/>`;
const e = (cx, cy, rx, ry, o = {}) => `<ellipse ${attrs({ cx, cy, rx, ry, ...o })}/>`;
const g = (kids, o = {}) => `<g ${attrs(o)}>${kids.join("")}</g>`;

/** Head, hair, brows, eyes and mouth are parameterised; the rest is per-pose. */
function head({ x, y, skin, hair, brow = "flat", eye = "open", mouth = "smile", beard = false }) {
  const brows = {
    flat:   `${p("M-34 -22 l 26 -3", OT)}${p("M8 -25 l 26 3", OT)}`,
    raised: `${p("M-36 -30 q 13 -10 28 -4", OT)}${p("M8 -34 q 15 -6 28 4", OT)}`,
    furrow: `${p("M-34 -18 q 14 -8 26 2", OT)}${p("M8 -16 q 12 -10 26 -2", OT)}`,
  }[brow];

  const eyes = {
    open: `${c(-20, 0, 9, { fill: INK })}${c(20, 0, 9, { fill: INK })}`,
    wide: `${c(-20, 0, 13, { fill: CREAM, ...O, "stroke-width": 5 })}${c(-20, 0, 6, { fill: INK })}
           ${c(20, 0, 13, { fill: CREAM, ...O, "stroke-width": 5 })}${c(20, 0, 6, { fill: INK })}`,
    squint: `${p("M-31 0 q 11 -11 22 0", OT)}${p("M9 0 q 11 -11 22 0", OT)}`,
  }[eye];

  const mouths = {
    smile: p("M-26 30 q 26 26 52 0", { ...OT, "stroke-width": 8 }),
    grin:  `${p("M-30 24 q 30 40 60 0 z", { fill: INK })}${p("M-22 27 q 22 8 44 0", { fill: CREAM, stroke: "none" })}`,
    flat:  p("M-22 34 l 44 0", { ...OT, "stroke-width": 8 }),
    small: p("M-13 32 q 13 12 26 0", { ...OT, "stroke-width": 7 }),
  }[mouth];

  return g([
    e(0, 6, 62, 70, { fill: skin, ...O }),
    // hair
    p("M-64 -10 q 6 -74 64 -74 q 58 0 64 74 q -18 -34 -64 -34 q -46 0 -64 34 z", { fill: hair, ...O }),
    beard ? p("M-58 22 q 10 62 58 62 q 48 0 58 -62 q -20 30 -58 30 q -38 0 -58 -30 z", { fill: hair, ...O }) : "",
    brows, eyes, mouths,
  ], { transform: `translate(${x} ${y})` });
}

/** 1 — the shrug: palms up, brows raised. "toh kya karein" */
const shrug = () => [
  p("M104 330 q 8 -74 96 -74 q 88 0 96 74 l 0 74 l -192 0 z", { fill: "#FFF3DC", ...O }),
  head({ x: 200, y: 168, skin: SKIN[1], hair: INK, brow: "raised", eye: "wide", mouth: "small" }),
  // arms out, palms open
  g([p("M0 0 q -44 26 -58 62", { ...OT, "stroke-width": 16 }),
     p("M-58 62 q -18 -14 -30 -4 q 10 22 30 26 q 22 4 26 -12 z", { fill: SKIN[1], ...O, "stroke-width": 6 })],
    { transform: "translate(116 316)" }),
  g([p("M0 0 q 44 26 58 62", { ...OT, "stroke-width": 16 }),
     p("M58 62 q 18 -14 30 -4 q -10 22 -30 26 q -22 4 -26 -12 z", { fill: SKIN[1], ...O, "stroke-width": 6 })],
    { transform: "translate(284 316)" }),
];

/** 2 — the deadpan stare. "hum karte hain prabandh" */
const deadpan = () => [
  p("M96 336 q 10 -78 104 -78 q 94 0 104 78 l 0 68 l -208 0 z", { fill: "#241C4D", ...O }),
  p("M168 262 l 32 40 l 32 -40 l 0 74 l -64 0 z", { fill: "#100C28", ...O, "stroke-width": 6 }),
  head({ x: 200, y: 172, skin: SKIN[3], hair: "#221833", brow: "furrow", eye: "open", mouth: "flat", beard: true }),
];

/** 3 — the delighted pair, hands up beside the face. */
const delighted = () => [
  p("M28 342 q 8 -60 76 -60 q 68 0 76 60 l 0 62 l -152 0 z", { fill: "#FFC94D", ...O }),
  p("M220 342 q 8 -60 76 -60 q 68 0 76 60 l 0 62 l -152 0 z", { fill: "#F49BC1", ...O }),
  head({ x: 104, y: 206, skin: SKIN[0], hair: "#3A2A20", brow: "raised", eye: "squint", mouth: "grin" }),
  head({ x: 296, y: 206, skin: SKIN[2], hair: "#1D1424", brow: "raised", eye: "squint", mouth: "grin" }),
  // hands beside each face
  e(36, 216, 20, 26, { fill: SKIN[0], ...O, "stroke-width": 6 }),
  e(364, 216, 20, 26, { fill: SKIN[2], ...O, "stroke-width": 6 }),
  c(296, 150, 7, { fill: "#E0218A" }),
];

/** 4 — approval: thumbs up, eyes shut, wide grin. */
const approve = () => [
  p("M104 336 q 8 -76 96 -76 q 88 0 96 76 l 0 68 l -192 0 z", { fill: "#12B886" }),
  p("M104 336 q 8 -76 96 -76 q 88 0 96 76 l 0 68 l -192 0 z", { fill: "none", ...O }),
  head({ x: 200, y: 170, skin: SKIN[1], hair: "#2A1F16", brow: "raised", eye: "squint", mouth: "grin" }),
  // thumb up
  g([p("M0 0 q 26 -6 34 -40 q 4 -18 18 -14 q 12 4 6 24 l -6 22 l 30 0 q 16 0 14 16 l -8 44 q -2 14 -18 14 l -56 0 z",
       { fill: SKIN[1], ...O, "stroke-width": 6 })],
    { transform: "translate(268 292) rotate(-8)" }),
];

const CAST = [
  { name: "shrug",     draw: shrug,     from: "#FF7A18", to: "#E0218A" },
  { name: "deadpan",   draw: deadpan,   from: "#3E2BD1", to: "#00B4D8" },
  { name: "delighted", draw: delighted, from: "#FFB800", to: "#FF5A36" },
  { name: "approve",   draw: approve,   from: "#7B2FF7", to: "#12B886" },
];

mkdirSync(OUT, { recursive: true });

for (const { name, draw, from, to } of CAST) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400" role="img" aria-label="">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
    </linearGradient>
    <pattern id="weave" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="2" height="13" fill="#ffffff" opacity=".34"/>
      <rect y="6" width="13" height="2" fill="#000000" opacity=".10"/>
    </pattern>
  </defs>
  <rect width="400" height="400" fill="url(#bg)"/>
  <rect width="400" height="400" fill="url(#weave)" opacity=".5"/>
  ${draw().join("\n  ")}
</svg>
`;
  writeFileSync(`${OUT}/${name}.svg`, svg);
}
console.log(`drew ${CAST.length} characters into ${OUT}/`);
