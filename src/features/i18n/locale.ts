export const LOCALES = ["en", "ja"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

/** A value written once per language. */
export type Localized<T = string> = Readonly<Record<Locale, T>>;

/** The site path of a page in a language: "/" and "/ai" in English, "/ja" and "/ja/ai" in Japanese. */
export function localePath(locale: Locale, path: `/${string}` = "/"): string {
  if (locale === DEFAULT_LOCALE) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}
