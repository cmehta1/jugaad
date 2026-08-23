/**
 * One flat illustration per seed jugaad, drawn on a 400x300 stage.
 *
 * Everything is built from the same three inks so 28 separate drawings still
 * read as one set: CREAM for the object itself, INK for outlines and shadow,
 * GLOW for the one thing in each scene that is doing the actual jugaad.
 */

export const CREAM = "#FFF8EC";
export const INK = "#17123A";
export const GLOW = "#FFD24A";

const s = (o) =>
  Object.entries(o)
    .map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}="${v}"`)
    .join(" ");

/** Primitives. Every motif is assembled from these so the line weight matches. */
const r = (x, y, w, h, o = {}) =>
  `<rect ${s({ x, y, width: w, height: h, fill: CREAM, ...o })}/>`;
const c = (cx, cy, rad, o = {}) => `<circle ${s({ cx, cy, r: rad, fill: CREAM, ...o })}/>`;
const e = (cx, cy, rx, ry, o = {}) => `<ellipse ${s({ cx, cy, rx, ry, fill: CREAM, ...o })}/>`;
const p = (d, o = {}) => `<path ${s({ d, fill: CREAM, ...o })}/>`;
const l = (x1, y1, x2, y2, o = {}) =>
  `<line ${s({ x1, y1, x2, y2, stroke: INK, strokeWidth: 5, strokeLinecap: "round", ...o })}/>`;
const g = (children, o = {}) => `<g ${s(o)}>${children.join("")}</g>`;

/** Outline style shared by every filled shape. */
const O = { stroke: INK, strokeWidth: 6, strokeLinejoin: "round" };
const OT = { ...O, strokeWidth: 5, fill: "none", strokeLinecap: "round" };

/** Rays / motion marks — the visual verb of the whole set. */
const rays = (cx, cy, count, r0, r1, o = {}) =>
  Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 - Math.PI / 2;
    return l(
      cx + Math.cos(a) * r0,
      cy + Math.sin(a) * r0,
      cx + Math.cos(a) * r1,
      cy + Math.sin(a) * r1,
      { stroke: GLOW, strokeWidth: 6, ...o }
    );
  }).join("");

/** Steam / smoke curl rising from a point. */
const curl = (x, y, h, o = {}) =>
  p(`M${x} ${y} c -14 -${h * 0.3} 14 -${h * 0.45} 0 -${h * 0.72} c -12 -${h * 0.22} 6 -${h * 0.3} 2 -${h * 0.4}`, {
    ...OT,
    stroke: CREAM,
    strokeWidth: 6,
    opacity: 0.9,
    ...o,
  });

const drops = (pts, o = {}) =>
  pts.map(([x, y, k = 1]) => p(`M${x} ${y - 13 * k} c 9 ${11 * k} 9 ${16 * k} 0 ${20 * k} c -9 -${4 * k} -9 -${9 * k} 0 -${20 * k}`, { fill: GLOW, ...o })).join("");

/** Sound / signal arcs opening to the right, used for wifi, whistle, antenna. */
const arcs = (x, y, count, step, o = {}) =>
  Array.from({ length: count }, (_, i) => {
    const rad = step * (i + 1);
    return p(`M${x} ${y - rad} a ${rad} ${rad} 0 0 1 0 ${rad * 2}`, {
      ...OT,
      stroke: GLOW,
      strokeWidth: 6,
      ...o,
    });
  }).join("");

// ---------------------------------------------------------------- the 28

/** 1 — table fan blowing through a wet bedsheet */
const fanChaddar = () =>
  g([
    // hanging sheet
    p("M228 66 L360 66 L360 226 c -22 14 -44 -14 -66 0 c -22 14 -44 -14 -66 0 Z", { ...O, opacity: 0.96 }),
    l(240, 96, 348, 96, { stroke: INK, strokeWidth: 4, opacity: 0.35 }),
    l(240, 132, 348, 132, { stroke: INK, strokeWidth: 4, opacity: 0.35 }),
    drops([[262, 214, 0.8], [312, 220, 0.8], [340, 208, 0.7]]),
    // fan
    c(140, 150, 62, O),
    c(140, 150, 16, { fill: GLOW, ...O }),
    p("M140 150 c 34 -44 54 -30 46 6 Z", { fill: GLOW, ...O, strokeWidth: 5 }),
    p("M140 150 c -8 54 -50 40 -44 6 Z", { fill: GLOW, ...O, strokeWidth: 5 }),
    p("M140 150 c -30 -46 6 -60 26 -32 Z", { fill: GLOW, ...O, strokeWidth: 5 }),
    r(122, 212, 36, 40, O),
    r(92, 248, 96, 18, { ...O, rx: 9 }),
    // airflow
    l(206, 128, 226, 128, { stroke: CREAM, strokeWidth: 6, opacity: 0.85 }),
    l(206, 156, 232, 156, { stroke: CREAM, strokeWidth: 6, opacity: 0.85 }),
    l(206, 184, 226, 184, { stroke: CREAM, strokeWidth: 6, opacity: 0.85 }),
  ]);

/** 2 — newspaper taped over the west window */
const newspaperWindow = () =>
  g([
    c(320, 92, 40, { fill: GLOW, ...O }),
    rays(320, 92, 8, 50, 68, { opacity: 0.9 }),
    r(70, 60, 190, 200, { ...O, rx: 6 }),
    l(165, 66, 165, 254, { strokeWidth: 6 }),
    l(76, 160, 254, 160, { strokeWidth: 6 }),
    // newspaper sheet, slightly askew
    g([r(0, 0, 150, 108, { ...O, rx: 4, fill: "#F2E4C8" }),
      l(14, 22, 136, 22, { strokeWidth: 5, opacity: 0.5 }),
      l(14, 44, 136, 44, { strokeWidth: 4, opacity: 0.35 }),
      l(14, 62, 100, 62, { strokeWidth: 4, opacity: 0.35 }),
      l(14, 80, 136, 80, { strokeWidth: 4, opacity: 0.35 }),
    ], { transform: "translate(92 96) rotate(-4)" }),
    r(150, 88, 34, 16, { fill: GLOW, ...O, strokeWidth: 4, rx: 2, transform: "rotate(-14 167 96)" }),
  ]);

/** 3 — matka, sweating cool */
const matka = () =>
  g([
    p("M200 92 c 74 0 104 52 104 92 c 0 46 -46 74 -104 74 c -58 0 -104 -28 -104 -74 c 0 -40 30 -92 104 -92 Z", O),
    p("M152 82 c 0 -14 22 -22 48 -22 c 26 0 48 8 48 22 c 0 12 -22 18 -48 18 c -26 0 -48 -6 -48 -18 Z", { fill: GLOW, ...O }),
    p("M126 176 c 40 18 108 18 148 0", OT),
    p("M132 206 c 42 16 96 16 136 0", { ...OT, opacity: 0.55 }),
    drops([[104, 150], [296, 162], [116, 206, 0.8]]),
    curl(200, 66, 44),
  ]);

/** 4 — bucket and mug over dead cooler pads */
const bucketMug = () =>
  g([
    // cooler body with pads
    r(56, 96, 132, 164, { ...O, rx: 8 }),
    ...Array.from({ length: 4 }, (_, i) => l(74 + i * 30, 116, 74 + i * 30, 240, { strokeWidth: 5, opacity: 0.4 })),
    ...Array.from({ length: 4 }, (_, i) => l(66, 130 + i * 30, 178, 130 + i * 30, { strokeWidth: 5, opacity: 0.4 })),
    // bucket, tipped
    g([p("M0 0 L118 0 L102 96 L16 96 Z", O), r(-6, -14, 130, 20, { ...O, rx: 8 })],
      { transform: "translate(196 78) rotate(18)" }),
    // pour
    p("M208 150 c 22 26 6 52 -18 74", { ...OT, stroke: GLOW, strokeWidth: 12 }),
    drops([[172, 236, 0.9]]),
    // mug
    p("M292 190 l 54 0 l -8 62 l -38 0 Z", O),
    p("M348 202 c 18 2 18 30 0 32", { ...OT, strokeWidth: 7 }),
  ]);

/** 5 — phone torch under a water bottle */
const bottleLantern = () =>
  g([
    c(200, 128, 92, { fill: GLOW, opacity: 0.28, stroke: "none" }),
    rays(200, 128, 12, 96, 124, { opacity: 0.75, strokeWidth: 5 }),
    // bottle
    p("M170 54 l 60 0 l 0 26 c 18 12 22 26 22 44 l 0 78 l -104 0 l 0 -78 c 0 -18 4 -32 22 -44 Z", O),
    r(174, 122, 52, 76, { fill: GLOW, opacity: 0.5, stroke: "none" }),
    r(172, 40, 56, 18, { ...O, rx: 4, fill: GLOW }),
    p("M182 138 c 12 -10 24 10 36 0", { ...OT, strokeWidth: 5, opacity: 0.7 }),
    // phone, face up
    r(150, 204, 100, 58, { ...O, rx: 10 }),
    c(200, 233, 13, { fill: GLOW, ...O, strokeWidth: 5 }),
  ]);

/** 6 — rubber band over a stripped screw */
const stripedScrew = () =>
  g([
    c(160, 168, 76, O),
    c(160, 168, 76, { fill: "none", stroke: INK, strokeWidth: 5, strokeDasharray: "3 14", opacity: 0.5 }),
    // chewed cross slot
    p("M136 144 l 20 20 l -22 22 l 22 22 l 22 -22 l 20 20 l 0 -84 Z", { fill: INK, opacity: 0.85, stroke: "none" }),
    // rubber band stretched across
    e(160, 168, 96, 30, { ...OT, stroke: GLOW, strokeWidth: 12, transform: "rotate(-18 160 168)" }),
    // screwdriver
    g([r(-16, -150, 32, 116, { ...O, rx: 6, fill: GLOW }), p("M-9 -36 l 18 0 l 0 40 l -18 0 Z", O)],
      { transform: "translate(272 116) rotate(24)" }),
  ]);

/** 7 — steel plate reflector behind an antenna */
const antennaPlate = () =>
  g([
    e(292, 150, 34, 96, { ...O, transform: "rotate(-12 292 150)" }),
    l(268, 78, 300, 222, { strokeWidth: 4, opacity: 0.35 }),
    p("M180 240 l 0 -120", { ...OT, strokeWidth: 8 }),
    p("M180 120 l -58 -52", { ...OT, strokeWidth: 7 }),
    p("M180 120 l 52 -46", { ...OT, strokeWidth: 7 }),
    c(180, 118, 12, { fill: GLOW, ...O, strokeWidth: 5 }),
    r(150, 238, 62, 22, { ...O, rx: 6 }),
    arcs(96, 118, 3, 22, { transform: "scale(-1 1) translate(-192 0)" }),
  ]);

/** 8 — router up on the almirah */
const routerAlmirah = () =>
  g([
    r(72, 120, 148, 148, { ...O, rx: 6 }),
    l(146, 126, 146, 262, { strokeWidth: 5, opacity: 0.4 }),
    c(136, 196, 7, { fill: INK, stroke: "none" }),
    c(156, 196, 7, { fill: INK, stroke: "none" }),
    // router on top
    r(96, 78, 100, 40, { ...O, rx: 8 }),
    l(112, 78, 100, 40, { strokeWidth: 6 }),
    l(180, 78, 192, 40, { strokeWidth: 6 }),
    c(120, 98, 6, { fill: GLOW, stroke: "none" }),
    c(140, 98, 6, { fill: GLOW, stroke: "none" }),
    arcs(212, 60, 3, 26),
  ]);

/** 9 — rolling the remote's batteries */
const remoteBatteries = () =>
  g([
    g([r(0, 0, 96, 190, { ...O, rx: 16 }),
      c(48, 34, 14, { fill: GLOW, ...O, strokeWidth: 5 }),
      ...[0, 1, 2].flatMap((row) => [0, 1, 2].map((col) => c(24 + col * 24, 82 + row * 32, 8, { fill: INK, stroke: "none" }))),
    ], { transform: "translate(56 62) rotate(-8)" }),
    // two cells, one mid-roll
    g([r(0, 0, 44, 104, { ...O, rx: 6 }), r(13, -12, 18, 14, { fill: GLOW, ...O, strokeWidth: 4, rx: 2 }), r(0, 62, 44, 42, { fill: GLOW, ...O, strokeWidth: 5 })],
      { transform: "translate(226 74) rotate(12)" }),
    g([r(0, 0, 44, 104, { ...O, rx: 6 }), r(13, -12, 18, 14, { fill: GLOW, ...O, strokeWidth: 4, rx: 2 }), r(0, 62, 44, 42, { fill: GLOW, ...O, strokeWidth: 5 })],
      { transform: "translate(292 156) rotate(-16)" }),
    p("M286 76 c 26 -14 44 -6 52 14", { ...OT, stroke: GLOW, strokeWidth: 6 }),
    p("M330 96 l 12 -6 l -2 16 Z", { fill: GLOW, stroke: "none" }),
  ]);

/** 10 — steel plate weighing down the cooker lid */
const cookerPlate = () =>
  g([
    p("M96 132 l 208 0 l -16 130 l -176 0 Z", O),
    e(200, 132, 108, 22, { ...O, fill: GLOW }),
    e(200, 106, 78, 16, O),
    r(192, 62, 16, 46, { ...O, rx: 5 }),
    c(200, 58, 15, { fill: GLOW, ...O, strokeWidth: 5 }),
    curl(200, 40, 40),
    p("M78 176 c -22 4 -22 34 0 38", { ...OT, strokeWidth: 8 }),
    p("M322 176 c 22 4 22 34 0 38", { ...OT, strokeWidth: 8 }),
  ]);

/** 11 — milk pouch as a piping bag */
const icingBag = () =>
  g([
    g([p("M0 0 l 104 0 l 0 128 l -52 34 l -52 -34 Z", O),
      l(16, 30, 88, 30, { strokeWidth: 5, opacity: 0.4 }),
      l(16, 54, 66, 54, { strokeWidth: 5, opacity: 0.4 }),
    ], { transform: "translate(120 46) rotate(-16)" }),
    p("M198 196 c 10 16 -4 26 -12 34", { ...OT, stroke: GLOW, strokeWidth: 12 }),
    // icing swirl on a cake edge
    r(176, 236, 156, 28, { ...O, rx: 6 }),
    p("M188 236 c 10 -20 30 -20 40 0 c 10 -20 30 -20 40 0 c 10 -20 30 -20 40 0", { ...OT, stroke: GLOW, strokeWidth: 10 }),
  ]);

/** 12 — wet cloth reading the gas cylinder level */
const gasCylinder = () =>
  g([
    p("M132 108 c 0 -22 18 -34 44 -34 c 26 0 44 12 44 34 l 0 132 c 0 14 -10 22 -26 22 l -36 0 c -16 0 -26 -8 -26 -22 Z", O),
    r(166, 44, 20, 32, { ...O, rx: 4 }),
    c(176, 40, 18, { fill: GLOW, ...O, strokeWidth: 5 }),
    // the wet line — everything below it stays dark
    p("M132 178 l 0 62 c 0 14 10 22 26 22 l 36 0 c 16 0 26 -8 26 -22 l 0 -62 Z", { fill: GLOW, opacity: 0.55, stroke: "none" }),
    l(126, 178, 226, 178, { stroke: GLOW, strokeWidth: 7, strokeDasharray: "12 9" }),
    // cloth
    p("M256 128 c 34 -14 62 6 58 34 c -4 26 -34 34 -56 22 c -18 -10 -20 -46 -2 -56 Z", { ...O, fill: CREAM, opacity: 0.95 }),
    drops([[268, 200, 0.8], [300, 210, 0.7]]),
  ]);

/** 13 — cotton cloth over the cup as a strainer */
const clothStrainer = () =>
  g([
    p("M124 148 l 128 0 l -14 108 l -100 0 Z", O),
    p("M252 168 c 26 2 26 42 0 44", { ...OT, strokeWidth: 7 }),
    // cloth draped over the rim
    p("M96 148 c 24 -30 160 -30 184 0 c -10 16 -34 22 -60 12 c -22 -8 -42 -8 -64 0 c -26 10 -50 4 -60 -12 Z", { ...O, fill: CREAM }),
    p("M188 96 c -8 26 -8 34 0 52", { ...OT, stroke: GLOW, strokeWidth: 8 }),
    // pouring tea
    g([p("M0 0 l 56 0 l -6 44 l -44 0 Z", { ...O, fill: GLOW })], { transform: "translate(232 44) rotate(28)" }),
    drops([[186, 214, 0.7]]),
  ]);

/** 14 — coconut shell scrubber */
const coconutScrub = () =>
  g([
    p("M200 88 c 58 0 96 40 96 88 c 0 44 -42 72 -96 72 c -54 0 -96 -28 -96 -72 c 0 -48 38 -88 96 -88 Z", O),
    p("M116 152 c 46 -26 122 -26 168 0", { ...OT, strokeWidth: 6, opacity: 0.55 }),
    ...Array.from({ length: 7 }, (_, i) => l(126 + i * 25, 108 + (i % 2) * 8, 122 + i * 25, 240, { strokeWidth: 4, opacity: 0.3 })),
    // scrub marks
    p("M300 92 c 22 -10 36 4 30 22", { ...OT, stroke: GLOW, strokeWidth: 7 }),
    p("M312 128 c 24 -8 38 8 30 26", { ...OT, stroke: GLOW, strokeWidth: 7 }),
    c(96, 96, 9, { fill: GLOW, stroke: "none" }),
    c(78, 128, 7, { fill: GLOW, stroke: "none", opacity: 0.8 }),
  ]);

/** 15 — cycle tube rubber cut into a tap washer */
const tapWasher = () =>
  g([
    p("M118 70 l 44 0 l 0 62 l 78 0 c 16 0 26 10 26 26 l 0 30 l -44 0 l 0 -14 l -60 0 l 0 84 l -44 0 Z", O),
    r(104, 46, 72, 24, { ...O, rx: 8, fill: GLOW }),
    // the washer, drawn out to one side
    c(300, 214, 40, { ...O, fill: GLOW }),
    c(300, 214, 15, { fill: INK, stroke: "none" }),
    p("M266 186 l 68 56", { ...OT, strokeWidth: 4, opacity: 0.4 }),
    drops([[140, 262, 0.9]]),
  ]);

/** 16 — whistle in the overhead tank pipe */
const tankWhistle = () =>
  g([
    // tank
    p("M64 62 l 152 0 l 0 96 l -152 0 Z", O),
    e(140, 62, 76, 20, { ...O, fill: GLOW }),
    // downpipe
    r(124, 158, 32, 76, { ...O }),
    p("M124 234 c 0 24 22 30 44 30 l 30 0", { ...OT, strokeWidth: 32, stroke: CREAM }),
    p("M124 234 c 0 24 22 30 44 30 l 30 0", { ...OT, strokeWidth: 32, stroke: INK, opacity: 0 }),
    r(108, 150, 64, 16, { ...O, rx: 4 }),
    // whistle
    c(228, 264, 26, { fill: GLOW, ...O }),
    r(240, 250, 34, 16, { fill: GLOW, ...O, strokeWidth: 5, rx: 4 }),
    arcs(288, 258, 3, 20),
    drops([[140, 196, 0.8]]),
  ]);

/** 17 — cold drink bottle drip irrigation */
const dripBottle = () =>
  g([
    // soil
    p("M40 236 c 60 -16 260 -16 320 0 l 0 40 l -320 0 Z", { fill: INK, opacity: 0.4, stroke: "none" }),
    l(40, 238, 360, 238, { strokeWidth: 6 }),
    // inverted bottle
    g([p("M0 0 l 72 0 l 0 118 c 0 22 -10 34 -22 44 l -28 0 c -12 -10 -22 -22 -22 -44 Z", O),
      r(20, 160, 32, 20, { ...O, rx: 4, fill: GLOW }),
      r(6, 20, 60, 74, { fill: GLOW, opacity: 0.45, stroke: "none" }),
    ], { transform: "translate(96 46) rotate(180 36 100)" }),
    drops([[132, 216, 0.8]]),
    // plant
    p("M266 240 l 0 -56", { ...OT, strokeWidth: 8 }),
    p("M266 200 c -34 -6 -44 -30 -40 -46 c 22 -2 40 20 40 46 Z", { fill: GLOW, ...O, strokeWidth: 5 }),
    p("M266 214 c 34 -8 44 -32 40 -48 c -22 -2 -40 22 -40 48 Z", { fill: GLOW, ...O, strokeWidth: 5 }),
  ]);

/** 18 — bucket bath */
const bucketBath = () =>
  g([
    p("M108 116 l 184 0 l -26 148 l -132 0 Z", O),
    e(200, 116, 92, 22, { ...O, fill: GLOW }),
    p("M112 132 c -26 8 -26 60 0 68", { ...OT, strokeWidth: 8 }),
    // mug dipped in
    g([p("M0 0 l 56 0 l -6 52 l -44 0 Z", { ...O, fill: GLOW }), p("M56 12 c 20 2 20 30 0 32", { ...OT, strokeWidth: 6 })],
      { transform: "translate(216 66) rotate(14)" }),
    drops([[150, 82, 0.7], [268, 52, 0.6]]),
    curl(140, 96, 34),
  ]);

/** 19 — chappal folded under the wobbly table leg */
const chappalWedge = () =>
  g([
    r(72, 96, 268, 22, { ...O, rx: 5 }),
    r(96, 118, 20, 116, { ...O }),
    r(296, 118, 20, 104, { ...O }),
    // the short leg, propped
    p("M290 222 c -34 6 -52 16 -52 26 c 0 12 20 18 50 18 c 30 0 48 -8 48 -20 c 0 -10 -16 -20 -46 -24 Z", { fill: GLOW, ...O }),
    l(240, 248, 336, 248, { strokeWidth: 4, opacity: 0.4 }),
    // wobble marks
    p("M62 130 c -14 8 -14 22 0 30", { ...OT, stroke: GLOW, strokeWidth: 6 }),
    p("M44 122 c -20 14 -20 46 0 60", { ...OT, stroke: GLOW, strokeWidth: 6, opacity: 0.6 }),
    c(200, 76, 16, { fill: GLOW, ...O, strokeWidth: 5 }),
  ]);

/** 20 — candle wax on a sticky drawer runner */
const candleDrawer = () =>
  g([
    r(60, 108, 190, 152, { ...O, rx: 6 }),
    r(60, 108, 190, 60, { ...O, rx: 6, fill: GLOW }),
    c(155, 138, 11, { fill: INK, stroke: "none" }),
    l(66, 172, 244, 172, { strokeWidth: 5, opacity: 0.4 }),
    c(155, 218, 11, { fill: INK, stroke: "none", opacity: 0.5 }),
    // candle
    g([r(0, 0, 34, 108, { ...O, rx: 5 }),
      l(17, 0, 17, -18, { strokeWidth: 5 }),
      p("M17 -20 c 14 -10 6 -30 -1 -34 c -6 12 -18 22 1 34 Z", { fill: GLOW, ...O, strokeWidth: 4 }),
    ], { transform: "translate(280 96) rotate(12)" }),
    p("M270 216 c -18 8 -30 6 -40 -2", { ...OT, stroke: GLOW, strokeWidth: 8 }),
  ]);

/** 21 — toothpaste filling a nail hole */
const toothpasteHole = () =>
  g([
    r(56, 56, 288, 200, { ...O, rx: 4, opacity: 0.96 }),
    ...Array.from({ length: 3 }, (_, i) => l(56, 122 + i * 46, 344, 122 + i * 46, { strokeWidth: 4, opacity: 0.18 })),
    c(178, 132, 14, { fill: INK, stroke: "none" }),
    c(178, 132, 24, { fill: "none", stroke: GLOW, strokeWidth: 6, strokeDasharray: "9 8" }),
    // tube
    g([p("M0 0 l 92 0 l 0 62 l -92 0 Z", O),
      p("M92 16 l 28 14 l -28 16 Z", { fill: GLOW, ...O, strokeWidth: 5 }),
      l(14, 14, 14, 48, { strokeWidth: 5, opacity: 0.4 }),
    ], { transform: "translate(216 176) rotate(-14)" }),
    c(178, 132, 7, { fill: GLOW, stroke: "none" }),
  ]);

/** 22 — balcony rope pulley for deliveries */
const ropePulley = () =>
  g([
    r(40, 44, 160, 20, { ...O, rx: 4 }),
    ...Array.from({ length: 4 }, (_, i) => l(64 + i * 34, 64, 64 + i * 34, 118, { strokeWidth: 6 })),
    l(40, 118, 200, 118, { strokeWidth: 6 }),
    c(238, 70, 26, { fill: GLOW, ...O }),
    c(238, 70, 8, { fill: INK, stroke: "none" }),
    l(214, 80, 214, 190, { strokeWidth: 5 }),
    l(262, 80, 262, 150, { strokeWidth: 5 }),
    // basket
    p("M186 190 l 96 0 l -14 66 l -68 0 Z", O),
    e(234, 190, 48, 12, { ...O, fill: GLOW }),
    p("M206 190 c 0 -26 56 -26 56 0", { ...OT, strokeWidth: 6 }),
  ]);

/** 23 — tilting the scooter to reach the last petrol */
const scooterTilt = () =>
  g([
    g([c(48, 200, 40, O), c(48, 200, 12, { fill: INK, stroke: "none" }),
      c(272, 200, 40, O), c(272, 200, 12, { fill: INK, stroke: "none" }),
      p("M76 186 c 26 -46 66 -52 96 -52 l 74 0 c 10 0 16 8 16 20 l -10 32 Z", { fill: GLOW, ...O }),
      p("M150 136 l 22 -60 l 44 0", { ...OT, strokeWidth: 8 }),
      p("M196 68 l 44 0", { ...OT, strokeWidth: 9 }),
      r(160, 118, 76, 22, { ...O, rx: 8 }),
    ], { transform: "translate(46 30) rotate(-14 160 150)" }),
    drops([[318, 150, 0.9]]),
    p("M336 96 c 14 8 14 26 0 34", { ...OT, stroke: GLOW, strokeWidth: 6, opacity: 0.7 }),
  ]);

/** 24 — sunglasses folded into a phone stand */
const sunglassStand = () =>
  g([
    // phone leaning back
    g([r(0, 0, 128, 200, { ...O, rx: 14 }), r(14, 20, 100, 150, { fill: GLOW, opacity: 0.4, stroke: "none" }), l(64, 186, 64, 186, { strokeWidth: 12 })],
      { transform: "translate(140 42) rotate(10)" }),
    // sunglasses, arms open
    e(128, 216, 40, 30, { ...O, fill: GLOW }),
    e(212, 216, 40, 30, { ...O, fill: GLOW }),
    p("M168 208 c 6 -8 14 -8 20 0", { ...OT, strokeWidth: 6 }),
    p("M88 206 c -22 -6 -36 8 -40 26", { ...OT, strokeWidth: 7 }),
    p("M252 206 c 22 -6 36 8 40 26", { ...OT, strokeWidth: 7 }),
  ]);

/** 25 — neem leaf smoke against mosquitoes */
const neemSmoke = () =>
  g([
    // smouldering bowl
    p("M120 216 l 160 0 c -6 34 -34 48 -80 48 c -46 0 -74 -14 -80 -48 Z", O),
    e(200, 216, 80, 16, { ...O, fill: GLOW }),
    // leaves
    p("M170 208 c -30 -18 -32 -52 -14 -66 c 20 4 30 40 14 66 Z", { fill: GLOW, ...O, strokeWidth: 5 }),
    p("M206 206 c 6 -34 36 -50 54 -40 c -2 22 -32 40 -54 40 Z", { fill: GLOW, ...O, strokeWidth: 5 }),
    p("M186 210 c -22 -26 -8 -58 12 -62 c 12 18 6 48 -12 62 Z", { fill: CREAM, ...O, strokeWidth: 5 }),
    curl(148, 176, 76),
    curl(232, 168, 88),
    // mosquito leaving
    g([e(0, 0, 16, 9, { fill: INK, stroke: "none" }),
      p("M-8 -6 c -14 -18 -30 -14 -34 2", { ...OT, strokeWidth: 4, stroke: INK }),
      p("M-8 4 c -16 14 -32 10 -36 -4", { ...OT, strokeWidth: 4, stroke: INK }),
    ], { transform: "translate(318 92) rotate(-18)", opacity: 0.75 }),
  ]);

/** 26 — newspaper stuffed into wet shoes */
const newspaperShoe = () =>
  g([
    p("M78 176 c 40 -8 62 6 84 24 c 22 18 62 22 96 22 c 22 0 30 10 30 22 l -210 0 c -14 0 -20 -8 -20 -20 Z", O),
    p("M96 178 c 0 -22 4 -34 10 -44", { ...OT, strokeWidth: 6 }),
    l(120, 210, 178, 210, { strokeWidth: 5, opacity: 0.4 }),
    // crumpled paper going in
    g([p("M0 20 l 26 -20 l 30 12 l 24 -12 l 10 30 l -18 24 l -34 -6 l -30 12 Z", { ...O, fill: "#F2E4C8" }),
      l(18, 22, 66, 16, { strokeWidth: 4, opacity: 0.4 }),
      l(24, 40, 72, 34, { strokeWidth: 4, opacity: 0.4 }),
    ], { transform: "translate(102 84) rotate(-10)" }),
    drops([[268, 118, 0.8], [304, 148, 0.7]]),
    p("M262 78 c 18 -14 40 -6 44 14", { ...OT, stroke: GLOW, strokeWidth: 6, opacity: 0.6 }),
  ]);

/** 27 — safety pin holding a broken chappal */
const safetyPinChappal = () =>
  g([
    p("M138 62 c 66 0 96 44 96 100 c 0 62 -30 100 -96 100 c -64 0 -94 -38 -94 -100 c 0 -56 30 -100 94 -100 Z", O),
    p("M138 96 c -34 4 -42 28 -40 44", { ...OT, strokeWidth: 8 }),
    p("M138 96 c 34 4 42 28 40 44", { ...OT, strokeWidth: 8 }),
    c(138, 92, 12, { fill: INK, stroke: "none" }),
    // the tear
    p("M44 176 l 40 8 l -34 14 l 44 10", { ...OT, strokeWidth: 6, stroke: INK, opacity: 0.55 }),
    // safety pin, oversized
    g([p("M0 0 l 150 0", { ...OT, stroke: GLOW, strokeWidth: 9 }),
      p("M0 22 l 128 0", { ...OT, stroke: GLOW, strokeWidth: 9 }),
      c(0, 11, 20, { fill: "none", stroke: GLOW, strokeWidth: 9 }),
      p("M128 22 c 22 0 26 -22 12 -22", { ...OT, stroke: GLOW, strokeWidth: 9 }),
    ], { transform: "translate(232 152) rotate(-24)" }),
  ]);

/** 28 — thread wrapped around a broken spectacle arm */
const threadSpecs = () =>
  g([
    e(122, 168, 52, 42, { ...O, fill: GLOW }),
    e(248, 168, 52, 42, { ...O, fill: GLOW }),
    p("M174 162 c 10 -12 22 -12 32 0", { ...OT, strokeWidth: 7 }),
    p("M70 152 c -22 -8 -34 -2 -40 10", { ...OT, strokeWidth: 7 }),
    // the broken arm, bound
    p("M300 152 c 24 -8 38 0 46 12", { ...OT, strokeWidth: 7 }),
    ...Array.from({ length: 6 }, (_, i) =>
      p(`M${306 + i * 9} ${140 + i * 3} c 6 12 4 20 -2 26`, { ...OT, stroke: INK, strokeWidth: 5 })
    ),
    // spool
    c(342, 246, 26, { ...O, fill: CREAM }),
    c(342, 246, 9, { fill: INK, stroke: "none" }),
    p("M330 224 c -20 -22 -12 -44 6 -56", { ...OT, strokeWidth: 5, stroke: INK, opacity: 0.6 }),
  ]);

/**
 * Keyed by seed title so a reordered seed file cannot silently shuffle the art.
 */
export const MOTIFS = {
  "Table fan + gili chaddar = poor man's AC": fanChaddar,
  "Newspaper on the west-facing window": newspaperWindow,
  "Matka water beats the fridge": matka,
  "Cooler pump dead? Bucket and a mug": bucketMug,
  "Phone torch + water bottle = room lantern": bottleLantern,
  "Rubber band on a stripped screw": stripedScrew,
  "Steel plate as a TV antenna booster": antennaPlate,
  "Router on top of the almirah": routerAlmirah,
  "Roll the remote batteries before replacing them": remoteBatteries,
  "Steel plate on the pressure cooker": cookerPlate,
  "Milk packet as an icing bag": icingBag,
  "Wet cloth trick to read a gas cylinder": gasCylinder,
  "Cotton cloth as a tea strainer": clothStrainer,
  "Coconut shell scrubber": coconutScrub,
  "Cycle tube rubber as a tap washer": tapWasher,
  "Whistle in the overhead tank pipe": tankWhistle,
  "Cold drink bottle drip irrigation": dripBottle,
  "Bucket bath beats the shower": bucketBath,
  "Chappal under the wobbly table leg": chappalWedge,
  "Candle wax on a sticky drawer": candleDrawer,
  "Toothpaste over a nail hole": toothpasteHole,
  "Balcony rope pulley for deliveries": ropePulley,
  "Tilt the scooter when petrol runs out": scooterTilt,
  "Sunglasses as a phone stand": sunglassStand,
  "Neem leaf smoke for mosquitoes": neemSmoke,
  "Newspaper inside wet shoes": newspaperShoe,
  "Safety pin for a broken chappal": safetyPinChappal,
  "Thread wrap on broken spectacle arms": threadSpecs,
};
