import type { Locale } from "@/features/i18n/locale";

import type { ExperienceEntry } from "../content";

export function ExperienceList({ entries, locale }: { entries: readonly ExperienceEntry[]; locale: Locale }) {
  return (
    <ol className="max-w-160">
      {entries.map((entry, index) => (
        <li
          key={index}
          className="grid grid-cols-[minmax(0,6.5rem)_minmax(0,1fr)] gap-x-5 border-t border-white/8 py-4.5 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-x-6"
        >
          <span className="font-mono text-xs leading-[22px] text-muted-foreground">{entry.period[locale]}</span>
          <div>
            <p className="text-[15px] leading-[22px] font-medium">{entry.title[locale]}</p>
            <p className="text-sm leading-[22px] text-muted-foreground">{entry.org[locale]}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
