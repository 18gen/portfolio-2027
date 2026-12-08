import type { MetadataRoute } from "next";

import { LOCALES, localePath } from "@/features/i18n/locale";
import { PROFILE } from "@/features/profile/profile";
import { siteUrl } from "@/features/site/site";

const PAGES = ["/", "/ai"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap((path) => {
    const languages = Object.fromEntries(LOCALES.map((locale) => [locale, siteUrl(localePath(locale, path))]));
    return LOCALES.map((locale) => ({
      url: siteUrl(localePath(locale, path)),
      lastModified: PROFILE.updated,
      alternates: { languages },
    }));
  });
}
