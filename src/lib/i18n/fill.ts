/**
 * Fills {name} placeholders. Separate from index.ts because that module is
 * `server-only` and the hero needs this in the browser.
 *
 * A missing value is left visible rather than blanked: an untranslated
 * "{count}" on the page is a bug someone reports, a silent gap is not.
 */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key) =>
    key in values ? String(values[key]) : whole
  );
}
