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
import { GHAR2 } from "./ghar2.mjs";
import { BIJLI2 } from "./bijli2.mjs";
import { GAON } from "./gaon.mjs";
import { DUKAAN } from "./dukaan.mjs";
import { SARDI } from "./sardi.mjs";
import { BACHAT2 } from "./bachat2.mjs";
import { PADHAI } from "./padhai.mjs";
import { SADAK } from "./sadak.mjs";
import { KAAGAZ } from "./kaagaz.mjs";
import { RASOI3 } from "./rasoi3.mjs";
import { PUJA } from "./puja.mjs";
import { BACHCHA2 } from "./bachcha2.mjs";
import { SOCIETY } from "./society.mjs";
import { SEHAT2 } from "./sehat2.mjs";
import { PHONE } from "./phone.mjs";
import { PAANI2 } from "./paani2.mjs";
import { GAADI2 } from "./gaadi2.mjs";
import { ROZMARRA2 } from "./rozmarra2.mjs";

const BY_CATEGORY = [
  ["rasoi", RASOI], ["ghar", GHAR], ["bijli", BIJLI], ["paani", PAANI],
  ["mausam", MAUSAM], ["gaadi", GAADI], ["safety", SAFETY],
  ["paisa", PAISA], ["rozmarra", ROZMARRA], ["rasoi", RASOI2], ["ghar", GHAR2], ["bijli", BIJLI2], ["rasoi", RASOI3], ["paani", PAANI2], ["gaadi", GAADI2], ["rozmarra", ROZMARRA2],
];

const CROSS_CUTTING = [SAFAR, TYOHAR, BACHCHE, BAGICHA, DAFTAR,
  SEHAT, HOSTEL, KAPDE, BAZAAR, BUDHAPE, MEHMAAN, PALTU, MONSOON, GARMI,
  GAON, DUKAAN, SARDI, BACHAT2, PADHAI, SADAK, KAAGAZ, PUJA, BACHCHA2, SOCIETY, SEHAT2, PHONE];

/**
 * `d` is the summary that goes on the card. The recipe fields are optional:
 * entries not yet converted to the structured format carry only `d`, and the
 * detail page renders that paragraph instead of empty headings.
 */
const shape = (r, category) => ({
  title: r.t,
  description: r.d,
  category,
  tags: r.g,
  kahan: r.kahan,
  saman: r.saman,
  kaise: r.kaise,
  kyun: r.kyun,
  kabNahi: r.kabNahi,
  saavdhani: r.saavdhani,
});

export const BATCHED_JUGAADS = [
  ...BY_CATEGORY.flatMap(([category, rows]) => rows.map((r) => shape(r, category))),
  ...CROSS_CUTTING.flatMap((rows) => rows.map((r) => shape(r, r.c))),
];
