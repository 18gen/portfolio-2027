import { ArrowUpRight } from "lucide-react";

import type { Locale } from "@/features/i18n/locale";
import { cn } from "@/lib/utils";

import type { ArticleEntry } from "../content";

const ROW = "grid grid-cols-[minmax(0,6.5rem)_minmax(0,1fr)_16px] gap-x-5 border-t border-white/8 py-4.5 sm:grid-cols-[7rem_minmax(0,1fr)_16px] sm:gap-x-6";

export function ArticleList({ entries, locale }: { entries: readonly ArticleEntry[]; locale: Locale }) {
  return (
    <ul className="max-w-160">
      {entries.map((entry, index) => {
        const body = (
          <>
            <time dateTime={entry.date} className="font-mono text-xs leading-[22px] text-muted-foreground">
              {entry.date.replaceAll("-", ".")}
            </time>
            <span>
              <span className="block text-[15px] leading-[22px] font-medium text-[#e8e8ea] transition-colors group-hover:text-foreground">
                {entry.title[locale]}
              </span>
              <span className="block text-sm leading-[22px] text-muted-foreground">{entry.readingTime[locale]}</span>
            </span>
            {entry.href && (
              <ArrowUpRight
                aria-hidden
                className="mt-[3px] size-4 -translate-x-1 translate-y-1 opacity-0 transition-[opacity,translate] duration-300 ease-out group-hover:translate-0 group-hover:opacity-100 motion-reduce:transition-none"
              />
            )}
          </>
        );
        return (
          <li key={index}>
            {entry.href ? (
              <a href={entry.href} className={cn(ROW, "group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hot")}>
                {body}
              </a>
            ) : (
              <div className={ROW}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
