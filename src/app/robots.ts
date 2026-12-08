import type { MetadataRoute } from "next";

import { siteUrl } from "@/features/site/site";

/** Every crawler is welcome, AI search and training crawlers included. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: siteUrl("/sitemap.xml"),
  };
}
