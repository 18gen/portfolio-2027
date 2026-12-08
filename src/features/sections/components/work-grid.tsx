import Image from "next/image";

import type { Locale } from "@/features/i18n/locale";

import type { WorkEntry } from "../content";

export function WorkGrid({ entries, locale }: { entries: readonly WorkEntry[]; locale: Locale }) {
  return (
    <ul className="grid max-w-160 grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2">
      {entries.map((entry, index) => {
        const title = entry.title[locale];
        const body = (
          <>
            <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-[10px] border border-white/8 bg-[#0c0c0e] transition-[border-color,translate] duration-300 ease-out group-hover:-translate-y-0.5 group-hover:border-white/20 motion-reduce:transition-none">
              {entry.image ? (
                <Image src={entry.image} alt="" fill sizes="(min-width: 640px) 320px, 100vw" className="object-cover" />
              ) : (
                <span className="font-mono text-[11px] text-muted-foreground">[Screenshot]</span>
              )}
            </div>
            <h3 className="mt-3 text-[15px] leading-[22px] font-medium">{title}</h3>
            <p className="text-sm leading-[22px] text-muted-foreground">{entry.summary[locale]}</p>
            <p className="mt-1 font-mono text-xs text-muted-foreground">{entry.meta[locale]}</p>
          </>
        );
        return (
          <li key={index} className="group min-w-0">
            {entry.href ? (
              <a href={entry.href} className="block rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hot">
                {body}
              </a>
            ) : (
              body
            )}
          </li>
        );
      })}
    </ul>
  );
}
