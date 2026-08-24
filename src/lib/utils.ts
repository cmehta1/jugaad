import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** "2 din pehle" style relative time, in Hinglish. */
export function timeAgo(iso: string): string {
  const secs = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (secs < 60) return "abhi abhi";
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins} min pehle`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} ghante pehle`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} din pehle`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} mahine pehle`;
  return `${Math.floor(months / 12)} saal pehle`;
}

export function compactNumber(n: number): string {
  if (n < 1000) return String(n);
  if (n < 100000) return `${(n / 1000).toFixed(n < 10000 ? 1 : 0)}k`;
  return `${(n / 100000).toFixed(1)}L`;
}

/** Stable 0..n-1 index derived from a string — used to pick a card gradient. */
export function hashIndex(seed: string, buckets: number): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return h % buckets;
}

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "http://localhost:3000";

/**
 * Devanagari and Latin need different faces: the display font (Bricolage) has
 * no Devanagari glyphs, so Hindi text set in it falls back to whatever the OS
 * happens to have — a different weight and colour to everything around it.
 * Baloo 2 covers both scripts, so anything containing Devanagari uses it.
 */
export function hasDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

/** Pick the right family for a string that may be in either script. */
export function scriptFont(text: string): string {
  return hasDevanagari(text) ? "font-deva" : "";
}
