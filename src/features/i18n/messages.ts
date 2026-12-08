import { COPY } from "@/features/bio/constants";

import type { Locale } from "./locale";

/** Interface copy for each language. The biography's own text stays in English. */
export const MESSAGES = {
  en: {
    language: { label: "Language" },
    profile: { social: "Social links" },
    sections: {
      label: "Sections",
      biography: "Biography",
      experience: "Experience",
      work: "Work",
      articles: "Articles",
    },
    // The biography's own English copy, kept with the biography.
    bio: { section: COPY.section, eyebrow: COPY.eyebrow, reset: COPY.reset, hints: COPY.hints },
  },
  ja: {
    language: { label: "言語" },
    profile: { social: "SNS" },
    sections: {
      label: "セクション",
      biography: "自己紹介",
      experience: "経歴",
      work: "制作",
      articles: "記事",
    },
    bio: {
      section: "インタラクティブな自己紹介",
      eyebrow: "書き進める自己紹介（英語）",
      reset: "自己紹介をリセット",
      hints: [
        { lead: "⊕ をドラッグ", rest: "するか、文章の下を長押しすると、続きが書かれます。" },
        { lead: "単語をクリック", rest: "すると、次に書かれる内容が変わります。⊕ を長押しでトーンを設定、ダブルクリックで解除。" },
      ],
    },
  },
} as const satisfies Record<Locale, unknown>;

export type Messages = (typeof MESSAGES)[Locale];
