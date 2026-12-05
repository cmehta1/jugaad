/**
 * Every batch in scripts/jugaads/, normalised to one shape.
 *
 * Two formats exist for a reason: the category files (rasoi.mjs, ghar.mjs …)
 * are all one category, so it is implied by the filename. The domain files
 * (safar.mjs, tyohar.mjs …) cut across categories — a festival jugaad can be
 * rasoi, ghar or safety — so each row carries its own `c`.
 */
import { RASOI } from "./rasoi.mjs";
import { GHAR } from "./ghar.mjs";
import { BIJLI } from "./bijli.mjs";
import { PAANI } from "./paani.mjs";
import { MAUSAM } from "./mausam.mjs";
import { GAADI } from "./gaadi.mjs";
import { SAFETY } from "./safety.mjs";
import { PAISA } from "./paisa.mjs";
import { ROZMARRA } from "./rozmarra.mjs";
import { SAFAR } from "./safar.mjs";
import { TYOHAR } from "./tyohar.mjs";
import { BACHCHE } from "./bachche.mjs";
import { BAGICHA } from "./bagicha.mjs";
import { DAFTAR } from "./daftar.mjs";
import { RASOI2 } from "./rasoi2.mjs";
import { SEHAT } from "./sehat.mjs";
import { HOSTEL } from "./hostel.mjs";
import { KAPDE } from "./kapde.mjs";
import { BAZAAR } from "./bazaar.mjs";
import { BUDHAPE } from "./budhape.mjs";
import { MEHMAAN } from "./mehmaan.mjs";
import { PALTU } from "./paltu.mjs";
import { MONSOON } from "./monsoon.mjs";
import { GARMI } from "./garmi.mjs";

const BY_CATEGORY = [
  ["rasoi", RASOI], ["ghar", GHAR], ["bijli", BIJLI], ["paani", PAANI],
  ["mausam", MAUSAM], ["gaadi", GAADI], ["safety", SAFETY],
  ["paisa", PAISA], ["rozmarra", ROZMARRA], ["rasoi", RASOI2],
];

const CROSS_CUTTING = [SAFAR, TYOHAR, BACHCHE, BAGICHA, DAFTAR,
  SEHAT, HOSTEL, KAPDE, BAZAAR, BUDHAPE, MEHMAAN, PALTU, MONSOON, GARMI];

export const BATCHED_JUGAADS = [
  ...BY_CATEGORY.flatMap(([category, rows]) =>
    rows.map((r) => ({ title: r.t, description: r.d, category, tags: r.g }))
  ),
  ...CROSS_CUTTING.flatMap((rows) =>
    rows.map((r) => ({ title: r.t, description: r.d, category: r.c, tags: r.g }))
  ),
];
