import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // /admin is behind a passcode, but there is no reason to advertise it,
      // and /auth pages are redirect targets with nothing to index.
      disallow: ["/admin", "/auth/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
