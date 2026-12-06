import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/lib/categories";
import { getSitemapRows } from "@/lib/supabase/queries";
import { SITE_URL } from "@/lib/utils";

/**
 * Without this, the only pages a crawler can reach are the ones linked from
 * the first screenful of the feed — every jugaad past the first page is
 * invisible, which is most of the site.
 *
 * Regenerated daily rather than per request: it is a few hundred rows of
 * database read and crawlers fetch it often.
 */
export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rows = await getSitemapRows();

  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/leaderboard`, changeFrequency: "daily", priority: 0.5 },
    { url: `${SITE_URL}/submit`, changeFrequency: "monthly", priority: 0.5 },
    ...CATEGORIES.map((c) => ({
      url: `${SITE_URL}/?cat=${c.id}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...rows.map((j) => ({
      url: `${SITE_URL}/j/${j.id}`,
      lastModified: new Date(j.created_at),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
