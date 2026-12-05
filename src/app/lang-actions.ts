"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { COOKIE } from "@/lib/i18n";
import { LOCALES, type Locale } from "@/lib/i18n/types";

/** Stores the visitor's language choice. A year, because it rarely changes. */
export async function setLocale(formData: FormData) {
  const next = String(formData.get("locale") ?? "");
  if (!LOCALES.includes(next as Locale)) return;

  (await cookies()).set(COOKIE, next, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  // Every page reads the cookie server-side, so all of them are now stale.
  revalidatePath("/", "layout");
}
