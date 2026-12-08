import type { Locale, Localized } from "@/features/i18n/locale";

import type { Month } from "./months";
import type { SchoolStatus } from "./timeline";

/**
 * Entries marked `draft` are placeholders, with the unknown parts in [brackets]. The home page shows
 * them so the layout can be judged; the AI-facing page and files leave them out. Replace the text and
 * drop the flag to publish an entry everywhere.
 */
interface Entry {
  draft?: true;
}

export interface JobEntry {
  id: string;
  role: Localized;
  /** The team within the company, named when the job is opened. */
  team?: Localized;
  org: Localized;
  /** The first and the last month of the job, both included. */
  start: Month;
  end: Month;
  /** What was done there, in full sentences. Shown when the job is opened. */
  points: Localized<readonly string[]>;
  tech: readonly string[];
  /** A square picture in /public, shown in a tile before the name. Without one, the words start right after the line. */
  logo?: string;
}

export interface SchoolEntry {
  id: string;
  name: Localized;
  /** The subject and the place: "Computer Science · Ontario, Canada". */
  detail: Localized;
  /** The month it was or will be finished; for a school still to start, the month it starts. */
  at: Month;
  status: SchoolStatus;
  /** As for a job: shown when there is one. */
  logo?: string;
}

export interface Experience {
  /** In any order: the timeline sorts them by date. */
  jobs: readonly JobEntry[];
  schools: readonly SchoolEntry[];
  born: { year: number; place: Localized };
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
  /** ISO date, e.g. 2026-11-26, when it is known. */
  date?: string;
  /** In the article's own language. */
  title: string;
  lang: Locale;
  outlet: Localized;
  kind: Localized;
  href: string;
  /** The article's picture in /public. */
  image: string;
}

/** The jobs and schools behind the Experience timeline, the /ai page and llms.txt. */
export const EXPERIENCE: Experience = {
  jobs: [
    {
      id: "woven",
      role: { en: "Software Engineer Intern", ja: "ソフトウェアエンジニア インターン" },
      team: { en: "Arene Simulation", ja: "Arene Simulation" },
      org: { en: "Woven by Toyota", ja: "ウーブン・バイ・トヨタ" },
      start: "2025-06",
      end: "2025-08",
      points: {
        en: [
          "Built a pipeline to convert 3D models from Blender into Unreal Engine and RoadRunner for asset and scenario creation",
          "Developed vehicle model validation tooling (body, wheels, paint), uncovering issues in 95% of existing assets",
          "Designed a customizable shell-based workflow with modular YAML configuration files for conversion/validation setup",
        ],
        ja: [
          "Blenderの3DモデルをUnreal EngineとRoadRunnerに変換し、アセットやシナリオの作成に使えるようにするパイプラインを構築",
          "車両モデル（ボディ・ホイール・塗装）の検証ツールを開発し、既存アセットの95%で問題を発見",
          "変換・検証の設定をモジュール化したYAMLファイルで自由に組める、シェルベースのワークフローを設計",
        ],
      },
      tech: ["Python", "Blender", "Unreal Engine"],
      logo: "/experience/woven.png",
    },
    {
      id: "mics",
      role: { en: "Software Engineer Intern", ja: "ソフトウェアエンジニア インターン" },
      org: { en: "Medical Informatics Co., Ltd.", ja: "Medical Informatics Co., Ltd." },
      start: "2024-05",
      end: "2025-06",
      points: {
        en: [
          "Built an electronic medical record system for 100+ home health care clinics (30,000+ patients) in Japan",
          "Refactored and optimized AI-based documentation functions, reducing operational costs by 97%",
          "Designed a statistical tool with charts, data tables, and CSV downloads extracted from medical records to analyze clinic management indicators",
        ],
        ja: [
          "国内の在宅医療クリニック100院以上（患者3万人以上）が使う電子カルテシステムを開発",
          "AIによる記録作成機能をリファクタリング・最適化し、運用コストを97%削減",
          "カルテから抽出したデータをグラフ・表・CSVで示し、クリニックの経営指標を分析できる統計ツールを設計",
        ],
      },
      tech: ["Next.js", "Ruby on Rails", "REST API"],
      logo: "/experience/mics.png",
    },
    {
      id: "geesehacks",
      role: { en: "Founder & Director", ja: "創設者・代表" },
      org: { en: "GeeseHacks", ja: "GeeseHacks" },
      start: "2024-01",
      end: "2025-01",
      points: {
        en: [
          "Led a team of 40 members in organizing a 300-participant hackathon on Jan. 25–26, 2025",
          "Secured $22k from industry giants such as Google, SunLife, and CS-CAN",
        ],
        ja: [
          "40人のチームを率い、2025年1月25〜26日に300人が参加するハッカソンを開催",
          "Google、SunLife、CS-CANなどの大手企業から2万2千ドルの協賛を獲得",
        ],
      },
      tech: ["Management"],
      logo: "/experience/geesehacks.png",
    },
    {
      id: "kagayaki",
      role: { en: "System Management Intern", ja: "システム管理 インターン" },
      org: { en: "Medical Corporation Kagayaki", ja: "医療法人かがやき" },
      start: "2022-07",
      end: "2022-08",
      points: {
        en: [
          "Developed and implemented QR code tracking system for blood containers used in transfusions",
          "Streamlined the process with a flowchart, enabling the first home blood transfusions in province",
          "The system is now implemented in several clinics, and over 100 patients have received blood transfusions at home",
        ],
        ja: [
          "輸血に使う血液容器を追跡するQRコードシステムを開発・導入",
          "フローチャートで手順を整理し、県内初の在宅輸血を実現",
          "このシステムは現在いくつかのクリニックで使われ、100人以上の患者さんが自宅で輸血を受けています",
        ],
      },
      tech: ["JavaScript"],
      logo: "/experience/kagayaki.png",
    },
  ],
  schools: [
    {
      id: "hamamatsu",
      name: { en: "Hamamatsu University School of Medicine", ja: "浜松医科大学" },
      detail: { en: "Medicine · Shizuoka, Japan", ja: "医学科 · 静岡県" },
      at: "2027-04",
      status: "starting",
      logo: "/experience/hamamatsu.png",
    },
    {
      id: "waterloo",
      name: { en: "University of Waterloo", ja: "ウォータールー大学" },
      detail: { en: "Computer Science · Ontario, Canada", ja: "コンピュータサイエンス · カナダ・オンタリオ州" },
      at: "2027-04",
      status: "graduating",
      logo: "/experience/waterloo.png",
    },
    {
      id: "seaquam",
      name: { en: "Seaquam Secondary School", ja: "シークアム・セカンダリースクール" },
      detail: { en: "British Columbia, Canada", ja: "カナダ・ブリティッシュコロンビア州" },
      at: "2022-06",
      status: "graduated",
    },
    {
      id: "honjo",
      name: { en: "Honjo Junior High School", ja: "本荘中学校" },
      detail: { en: "Gifu, Japan", ja: "岐阜県" },
      at: "2019-03",
      status: "graduated",
    },
  ],
  born: { year: 2003, place: { en: "Born in Aichi, raised in Gifu", ja: "愛知県生まれ、岐阜県育ち" } },
};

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

const INTERVIEW = { en: "Interview", ja: "インタビュー" };
const COMEDIA = { en: "co-media", ja: "コメディア" };

/** Newest first. The pictures are the articles' own, shown with the links to them. */
export const ARTICLES: readonly ArticleEntry[] = [
  {
    date: "2026-11-26",
    title: "〈合格者インタビュー〉23歳男性　海外大4年生　浜松医科大学に合格！",
    lang: "ja",
    outlet: { en: "Morris LAB", ja: "Morris LAB" },
    kind: INTERVIEW,
    href: "https://toyamauniv.thebase.in/blog/2026/11/26/112550",
    image: "/articles/morris.jpg",
  },
  {
    date: "2025-03-05",
    title: "医療現場とテクノロジーの架け橋になる ー 市橋源さん（後編）",
    lang: "ja",
    outlet: COMEDIA,
    kind: { en: "Interview, part 2", ja: "インタビュー（後編）" },
    href: "https://www.co-media.jp/article/30055",
    image: "/articles/comedia-2.jpg",
  },
  {
    date: "2025-03-05",
    title: "Googleも支援！社会実装型ハッカソン「GeeseHacks」を企画した大学生 ー 市橋源さん（前編）",
    lang: "ja",
    outlet: COMEDIA,
    kind: { en: "Interview, part 1", ja: "インタビュー（前編）" },
    href: "https://www.co-media.jp/article/30054",
    image: "/articles/comedia-1.jpg",
  },
  {
    date: "2025-02-08",
    title: "The winners of GeeseHacks and what's next for this student-run hackathon",
    lang: "en",
    outlet: { en: "Imprint", ja: "Imprint" },
    kind: { en: "News", ja: "ニュース" },
    href: "https://uwimprint.ca/the-winners-of-geesehacks-and-whats-next-for-this-student-run-hackathon/",
    image: "/articles/imprint.jpg",
  },
  {
    date: "2024-12-22",
    title: "ハッカソンは日本を変えるかもしれない",
    lang: "ja",
    outlet: { en: "note", ja: "note" },
    kind: { en: "Essay", ja: "エッセイ" },
    href: "https://note.com/gen3215/n/n062f7019e8b7",
    image: "/articles/note.jpg",
  },
];

export function published<T extends Entry>(entries: readonly T[]): T[] {
  return entries.filter((entry) => !entry.draft);
}
