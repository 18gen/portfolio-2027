import type { Locale } from "@/features/i18n/locale";
import { MESSAGES } from "@/features/i18n/messages";

import type { Experience, JobEntry, SchoolEntry } from "./content";
import { formatMonth, formatPeriod, monthIndex, yearOf } from "./months";

/** The experience as plain lists, for the /ai page and llms.txt. The timeline has its own order. */

/** Jobs, the one that ended last first. */
export function jobsByDate(experience: Experience): JobEntry[] {
  return [...experience.jobs].sort((a, b) => monthIndex(b.end) - monthIndex(a.end) || monthIndex(b.start) - monthIndex(a.start));
}

/** Schools, the latest first; within a month, one still to start before one being finished. */
export function schoolsByDate(experience: Experience): SchoolEntry[] {
  const starting = (school: SchoolEntry) => (school.status === "starting" ? 1 : 0);
  return [...experience.schools].sort((a, b) => monthIndex(b.at) - monthIndex(a.at) || starting(b) - starting(a));
}

/** When a job ran: Jun – Aug 2025; 2025年6月〜8月. */
export function jobPeriod(job: JobEntry, locale: Locale): string {
  return formatPeriod(monthIndex(job.start), monthIndex(job.end), locale);
}

/** What happens at a school and when: Graduated 2022, Starting Apr 2027; 2022年 卒業, 2027年4月 入学予定. */
export function schoolWhen(school: SchoolEntry, locale: Locale): string {
  const status = MESSAGES[locale].experience.status[school.status];
  const at = monthIndex(school.at);
  const when = school.status === "starting" ? formatMonth(at, locale) : locale === "ja" ? `${yearOf(at)}年` : String(yearOf(at));
  return locale === "ja" ? `${when} ${status}` : `${status} ${when}`;
}
