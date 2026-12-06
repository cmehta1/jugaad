import type { Jugaad } from "@/lib/types";

/**
 * Whether a row carries the structured recipe. Steps, mechanism and limit are
 * the load-bearing three — a row with only a `kahan` line is still prose, and
 * rendering labelled headings around nothing reads worse than the paragraph.
 */
export function hasRecipe(j: Jugaad): boolean {
  return Boolean(j.kaise?.length && j.kyun && j.kab_nahi);
}
