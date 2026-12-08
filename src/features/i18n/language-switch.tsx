import { Fragment } from "react";

import { cn } from "@/lib/utils";

import { LOCALES, localePath, type Locale } from "./locale";
import { MESSAGES } from "./messages";

const NAMES: Record<Locale, string> = { en: "EN", ja: "日本語" };

/**
 * Links to the same page in each language. Plain links: the languages have separate root layouts, so
 * switching loads the other page in full anyway.
 */
export function LanguageSwitch({ locale, path = "/" }: { locale: Locale; path?: `/${string}` }) {
  return (
    <nav aria-label={MESSAGES[locale].language.label} className="flex items-center text-[13px] leading-none">
      {LOCALES.map((target, index) => (
        <Fragment key={target}>
          {index > 0 && (
            <span aria-hidden className="text-muted-foreground/50">
              /
            </span>
          )}
          <a
            href={localePath(target, path)}
            hrefLang={target}
            lang={target}
            aria-current={target === locale ? "page" : undefined}
            className={cn(
              "rounded-md px-2 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-hot",
              target === locale ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {NAMES[target]}
          </a>
        </Fragment>
      ))}
    </nav>
  );
}
