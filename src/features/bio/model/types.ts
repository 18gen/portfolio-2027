export type Topic = "medicine" | "engineering" | "farming" | "bridge";

/** The three ways the tendency dial can lean the writing. */
export type PoleId = "concise" | "personal" | "future";

export type FactId =
  | "waterloo"
  | "hamamatsu"
  | "farming"
  | "hospital-ai"
  | "community-medicine"
  | "connect"
  | "rural"
  | "ai-care"
  | "food"
  | "people"
  | "build"
  | "beginner"
  | "why"
  | "figuring"
  | "next"
  | "talk";

/** A hand-written sentence the mock generator can write, one word at a time. */
export interface Candidate {
  fact: FactId;
  topics: Partial<Record<Topic, number>>;
  base: number;
  /** The detailed variant of a fact, preferred when its topic is picked. */
  deep?: boolean;
  /** How personal or forward-looking the sentence is; the dial pulls toward these. */
  lean?: Partial<Record<Exclude<PoleId, "concise">, number>>;
  text: string;
}

export interface Word {
  id: string;
  text: string;
  /** The text, picks and tendencies before this word at the moment it was written. */
  signature: string;
}

export interface Tendency {
  pole: PoleId;
  /** 0–1. */
  strength: number;
  /** How many words the text had when it was set; its chip is pinned beside that point. */
  at: number;
}

/** Everything a generator looks at to choose the next word. */
export interface Draft {
  words: readonly Word[];
  /** Ids of the picked words. */
  links: readonly string[];
  tendencies: readonly Tendency[];
  seedCount: number;
}

export interface Generator {
  nextWord(draft: Draft): string | null;
}

export interface BioState extends Draft {
  /** Erased words, most recent last. They come back only while nothing before them has changed. */
  redo: readonly Word[];
  atEnd: boolean;
  /** First index added by the latest action; those words play the appear animation. */
  enterFrom: number;
  serial: number;
}
