"use client";

import { useEffect, useRef, useState } from "react";
import { Languages } from "lucide-react";
import { setLocale } from "@/app/lang-actions";
import { LOCALE_NAMES, LOCALES, type Locale } from "@/lib/i18n/types";
import { cn } from "@/lib/utils";

/**
 * Each language is written in its own script, never transliterated — somebody
 * looking for Bengali scans for বাংলা, not for the word "Bengali" in Latin.
 */
export function LanguageSwitcher({ current }: { current: Locale }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={LOCALE_NAMES[current]}
        className="grid size-10 place-items-center rounded-full transition-colors hover:surface-sunken"
      >
        <Languages className="size-4" />
      </button>

      {open && (
        <div
          role="menu"
          className="surface-raised absolute right-0 z-50 mt-2 w-44 overflow-hidden rounded-xl border border-line py-1 shadow-xl"
        >
          {LOCALES.map((code) => (
            <form key={code} action={setLocale}>
              <input type="hidden" name="locale" value={code} />
              <button
                type="submit"
                role="menuitem"
                onClick={() => setOpen(false)}
                className={cn(
                  "flex w-full items-center justify-between px-4 py-2.5 text-sm hover:surface-sunken",
                  code === current ? "font-extrabold text-saffron" : "font-semibold"
                )}
              >
                <span className={code === "en" ? "" : "font-deva"}>{LOCALE_NAMES[code]}</span>
                {code === current && <span aria-hidden>✓</span>}
              </button>
            </form>
          ))}
        </div>
      )}
    </div>
  );
}
