import type { Locale } from "@/features/i18n/locale";

/** A year and a month, written "2025-06". */
export type Month = `${number}-${string}`;

const PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;
const SHORT_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** Months counted from year 0, so that two months can be subtracted: "2025-06" is 2025 × 12 + 5. */
export function monthIndex(month: Month): number {
  const match = PATTERN.exec(month);
  if (!match) throw new Error(`Expected a month written like 2025-06, got "${month}"`);
  return Number(match[1]) * 12 + Number(match[2]) - 1;
}

export function yearOf(index: number): number {
  return Math.floor(index / 12);
}

function monthNumber(index: number): number {
  return (index % 12) + 1;
}

/** The form the timeline's date column uses: 2025.08. */
export function dotted(index: number): string {
  return `${yearOf(index)}.${String(monthNumber(index)).padStart(2, "0")}`;
}

/** One month: Apr 2027, 2027年4月. */
export function formatMonth(index: number, locale: Locale): string {
  return locale === "ja"
    ? `${yearOf(index)}年${monthNumber(index)}月`
    : `${SHORT_EN[index % 12]} ${yearOf(index)}`;
}

/** From the first month to the last, both included: Jun – Aug 2025, May 2024 – Jun 2025; 2025年6月〜8月. */
export function formatPeriod(first: number, last: number, locale: Locale): string {
  if (first === last) return formatMonth(first, locale);
  const sameYear = yearOf(first) === yearOf(last);
  if (locale === "ja") {
    return sameYear
      ? `${yearOf(first)}年${monthNumber(first)}月〜${monthNumber(last)}月`
      : `${formatMonth(first, "ja")}〜${formatMonth(last, "ja")}`;
  }
  return sameYear
    ? `${SHORT_EN[first % 12]} – ${formatMonth(last, "en")}`
    : `${formatMonth(first, "en")} – ${formatMonth(last, "en")}`;
}

/** How long, counting both the first and the last month: 3 mo, 1 yr 2 mo; 3か月, 1年2か月. */
export function formatLength(first: number, last: number, locale: Locale): string {
  const total = last - first + 1;
  const years = Math.floor(total / 12);
  const months = total % 12;
  if (locale === "ja") return `${years ? `${years}年` : ""}${months ? `${months}か月` : ""}`;
  const parts = [];
  if (years) parts.push(`${years} ${years === 1 ? "yr" : "yrs"}`);
  if (months) parts.push(`${months} mo`);
  return parts.join(" ");
}
