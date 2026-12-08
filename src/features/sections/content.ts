import type { Localized } from "@/features/i18n/locale";

/**
 * Entries marked `draft` are placeholders, with the unknown parts in [brackets]. The home page shows
 * them so the layout can be judged; the AI-facing page and files leave them out. Replace the text and
 * drop the flag to publish an entry everywhere.
 */
interface Entry {
  draft?: true;
}

export interface ExperienceEntry extends Entry {
  period: Localized;
  title: Localized;
  org: Localized;
}

export interface WorkEntry extends Entry {
  title: Localized;
  summary: Localized;
  /** Year and stack, or status. */
  meta: Localized;
  href?: string;
  /** Path of a 16:9 image in /public. */
  image?: string;
}

export interface ArticleEntry extends Entry {
  /** ISO date, e.g. 2026-11-20. */
  date: string;
  title: Localized;
  readingTime: Localized;
  href?: string;
}

/** Newest first. */
export const EXPERIENCE: readonly ExperienceEntry[] = [
  {
    period: { en: "From Apr 2027", ja: "2027年4月から" },
    title: { en: "Medicine", ja: "医学科" },
    org: { en: "Hamamatsu University School of Medicine", ja: "浜松医科大学" },
  },
  {
    period: { en: "Now", ja: "現在" },
    title: { en: "Computer Science", ja: "コンピュータサイエンス" },
    org: { en: "University of Waterloo", ja: "ウォータールー大学" },
  },
  {
    draft: true,
    period: { en: "[20XX] — [20XX]", ja: "[20XX] — [20XX]" },
    title: { en: "[Role]", ja: "[役職]" },
    org: { en: "[Organization]", ja: "[所属]" },
  },
  {
    draft: true,
    period: { en: "[20XX] — [20XX]", ja: "[20XX] — [20XX]" },
    title: { en: "[Role]", ja: "[役職]" },
    org: { en: "[Organization]", ja: "[所属]" },
  },
];

export const WORK: readonly WorkEntry[] = [
  {
    title: { en: "Interactive Biography", ja: "インタラクティブ・バイオグラフィー" },
    summary: {
      en: "A biography the visitor writes by dragging ⊕.",
      ja: "⊕ をドラッグして、訪れた人が書き進める自己紹介。",
    },
    meta: { en: "2026 · Next.js", ja: "2026 · Next.js" },
  },
  {
    title: { en: "Hospital AI", ja: "病院のためのAI" },
    summary: { en: "An AI system that runs inside a hospital.", ja: "病院の中で動くAIシステム。" },
    meta: { en: "In progress", ja: "開発中" },
  },
  {
    draft: true,
    title: { en: "[Project]", ja: "[プロジェクト]" },
    summary: { en: "[One line about it]", ja: "[ひとことで説明]" },
    meta: { en: "[Year] · [Stack]", ja: "[年] · [技術]" },
  },
  {
    draft: true,
    title: { en: "[Project]", ja: "[プロジェクト]" },
    summary: { en: "[One line about it]", ja: "[ひとことで説明]" },
    meta: { en: "[Year] · [Stack]", ja: "[年] · [技術]" },
  },
];

/** Newest first. */
export const ARTICLES: readonly ArticleEntry[] = [
  {
    draft: true,
    date: "2026-11-20",
    title: { en: "[Article title]", ja: "[記事のタイトル]" },
    readingTime: { en: "[5 min read]", ja: "[5分]" },
  },
  {
    draft: true,
    date: "2026-10-02",
    title: { en: "[Another article title]", ja: "[別の記事のタイトル]" },
    readingTime: { en: "[8 min read]", ja: "[8分]" },
  },
  {
    draft: true,
    date: "2026-08-14",
    title: {
      en: "[A longer article title that may run onto a second line]",
      ja: "[2行目に折り返すかもしれない、少し長めの記事のタイトル]",
    },
    readingTime: { en: "[4 min read]", ja: "[4分]" },
  },
];

export function published<T extends Entry>(entries: readonly T[]): T[] {
  return entries.filter((entry) => !entry.draft);
}
