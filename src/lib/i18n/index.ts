import "server-only";
import { cookies } from "next/headers";
import { en } from "./locales/en";
import { hi } from "./locales/hi";
import { mr } from "./locales/mr";
import { bn } from "./locales/bn";
import { ta } from "./locales/ta";
import { te } from "./locales/te";
import { gu } from "./locales/gu";
import { LOCALES, type Dict, type Locale } from "./types";

export const COOKIE = "jugaad_lang";

const DICTS: Record<Locale, Dict> = { en, hi, mr, bn, ta, te, gu };

function parse(value: string | undefined): Locale | null {
  return LOCALES.includes(value as Locale) ? (value as Locale) : null;
}

/**
 * The visitor's language: their explicit choice first, then what their browser
 * asked for, then English.
 *
 * A cookie rather than a /hi/ URL prefix. The prefix is the better answer for
 * SEO once the *content* is translated, but today only the chrome is — seven
 * URLs serving the same Hinglish jugaads would be seven near-duplicate pages
 * competing with each other, which is exactly the thin-content pattern that
 * gets a site demoted.
 */
export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  const chosen = parse(store.get(COOKIE)?.value);
  if (chosen) return chosen;

  // Accept-Language is a ranked list; take the first tag we actually have.
  const header = (await import("next/headers")).headers;
  const accept = (await header()).get("accept-language") ?? "";
  for (const part of accept.split(",")) {
    const tag = part.split(";")[0]?.trim().toLowerCase().split("-")[0];
    const match = parse(tag);
    if (match) return match;
  }
  return "en";
}

export async function getDict(): Promise<Dict> {
  return DICTS[await getLocale()];
}

export { fill } from "./fill";
export { LOCALES, LOCALE_NAMES, INDIC } from "./types";
export type { Dict, Locale } from "./types";
