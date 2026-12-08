/**
 * The site's public origin, for canonical links, JSON-LD, llms.txt and the sitemap. Set SITE_URL in
 * production (e.g. https://example.com); on Vercel the production domain is used when it is not set.
 */
export function resolveSiteUrl(env: Readonly<Record<string, string | undefined>>): string {
  const candidates = [
    env.SITE_URL,
    env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`,
  ];
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      const url = new URL(candidate);
      if (url.protocol === "https:" || url.protocol === "http:") return url.origin;
    } catch {
      // Not a URL; try the next one.
    }
  }
  return "http://localhost:3000";
}

export const SITE_URL = resolveSiteUrl(process.env);

/** An absolute URL on this site. */
export function siteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}
