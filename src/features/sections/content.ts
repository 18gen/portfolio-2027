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
  id: string;
  title: Localized;
  summary: Localized;
  /** Where and when it was made. */
  meta: Localized;
  /** Languages and tools: the tooltip on the closed row, the chips in the open one. */
  tech: readonly string[];
  /** A 16:9 still in /public. It is the row's thumbnail and the picture that moves into the open panel. */
  poster: string;
  /** A short silent loop in /public, played once the row is open. It starts on the poster's frame. */
  video?: string;
  /** The source code. */
  href?: string;
  /** Shown instead of a link when the source cannot be shared. */
  note?: Localized;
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
    id: "interactive-biography",
    title: { en: "Interactive Biography", ja: "インタラクティブ・バイオグラフィー" },
    summary: {
      en: "A biography that keeps writing itself as you play with it. Drag ⊕ to keep writing, click a word to steer what comes next, and hold ⊕ to set the tone.",
      ja: "触れるほど書き進む自己紹介。⊕ をドラッグすると続きが書かれ、単語をクリックすると次の内容が変わり、⊕ を長押しするとトーンを設定できます。",
    },
    meta: { en: "2026 · This site", ja: "2026 · このサイト" },
    tech: ["TypeScript", "Next.js", "Tailwind CSS"],
    poster: "/work/interactive-bio.jpg",
  },
  {
    id: "meta-connect",
    title: { en: "Meta Connect", ja: "Meta Connect" },
    summary: {
      en: "A platform where AI agents copy your communication style and chat on your behalf with other AI agents. They match you at random, measure compatibility, and even suggest what to say next, making it easy to start talking to new people.",
      ja: "あなたの話し方をまねたAIエージェントが、代わりにほかの人のエージェントと会話するプラットフォーム。ランダムに相手を選んで相性を測り、次に何を話せばよいかまで提案するので、初対面の人とも気軽に話し始められます。",
    },
    meta: { en: "Meta Llama Hackathon · 2024", ja: "Meta Llama Hackathon · 2024" },
    tech: ["Next.js", "Nebius", "Llama 3.2"],
    poster: "/work/meta-connect.jpg",
    video: "/work/meta-connect.mp4",
    href: "https://github.com/Ri-Hong/Meta-Connect",
  },
  {
    id: "live-story",
    title: { en: "LiveStory", ja: "LiveStory" },
    summary: {
      en: "An interactive storybook where characters come to life, letting children talk with them in real time to explore emotions and ask questions. With AI voice-to-voice pipelines, readers can feel what their characters feel.",
      ja: "登場人物が動き出す、対話型の絵本。子どもたちはキャラクターとリアルタイムで話し、気持ちを聞いたり質問したりできます。AIによる音声対話で、キャラクターの感情まで伝わります。",
    },
    meta: { en: "Cal Hacks 11.0 · 2024", ja: "Cal Hacks 11.0 · 2024" },
    tech: ["Python", "Reflex", "Vapi API"],
    poster: "/work/live-story.jpg",
    video: "/work/live-story.mp4",
    href: "https://github.com/pranavbedi/LiveStory",
  },
  {
    id: "memory-lane",
    title: { en: "Y+Our Memory Lane", ja: "Y+Our Memory Lane" },
    summary: {
      en: "Made at UofTHacks 11, whose theme was nostalgia, it plays Street View as a time-lapse from the exact same viewpoint and tells the stories of each place's landmarks and history. Visitors can add their own photos and stories, merging “your” and “our” memory lanes into one.",
      ja: "「ノスタルジア」がテーマのUofTHacks 11で制作。同じ場所・同じ視点のストリートビューをタイムラプスで見せ、その土地のランドマークや歴史の物語を添えます。訪れた人は自分の写真や思い出も投稿でき、「あなた」と「わたしたち」の思い出がひとつにつながります。",
    },
    meta: { en: "UofTHacks 11 · 2024", ja: "UofTHacks 11 · 2024" },
    tech: ["Django", "HTML/CSS", "Google Maps API", "Cohere API"],
    poster: "/work/memory-lane.jpg",
    video: "/work/memory-lane.mp4",
    href: "https://github.com/18gen/UofTHacks2024",
  },
  {
    id: "sustainable-chef",
    title: { en: "Sustainable Chef", ja: "Sustainable Chef" },
    summary: {
      en: "A cooking assistant built at Hack the Change to reduce food waste. It tracks when groceries expire and suggests recipes that use them, then generates a picture of the dish, turning leftovers into a creative and sustainable meal.",
      ja: "Hack the Changeで制作した、食品ロスを減らすための料理アシスタント。食材の期限を記録してそれを使うレシピを提案し、できあがる料理の画像も生成します。余りものを、創造的でサステナブルな一皿に変えます。",
    },
    meta: { en: "Hack the Change · 2023", ja: "Hack the Change · 2023" },
    tech: ["Flask", "HTML/CSS", "OpenAI API", "DALL·E"],
    poster: "/work/sustainable-chef.jpg",
    video: "/work/sustainable-chef.mp4",
    href: "https://github.com/18gen/receipt-generator",
  },
  {
    id: "chess",
    title: { en: "Chess Game", ja: "チェスゲーム" },
    summary: {
      en: "A chess game built entirely in C++ for a CS246 group project, with computer players at levels 1 to 4 and graphics drawn with XQuartz.",
      ja: "CS246のグループ課題として、C++だけで作ったチェスゲーム。レベル1〜4のコンピュータ対戦と、XQuartzで描くグラフィックを備えています。",
    },
    meta: { en: "CS246 group project · University of Waterloo", ja: "CS246 グループ課題 · ウォータールー大学" },
    tech: ["C++", "XQuartz"],
    poster: "/work/chess.jpg",
    video: "/work/chess.mp4",
    note: {
      en: "The source code is not shareable due to academic policies.",
      ja: "大学の規定により、ソースコードは公開していません。",
    },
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
