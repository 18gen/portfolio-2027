export type Topic = "medicine" | "engineering" | "farming" | "bridge";

export type FactId = "waterloo" | "hamamatsu" | "hospital-ai" | "community-medicine" | "farming" | "connect";

/** A hand-written sentence the mock generator can write, one word at a time. */
export interface Candidate {
  fact: FactId;
  topics: Partial<Record<Topic, number>>;
  base: number;
  /** The detailed variant of a fact, preferred only when its topic is weighted up. */
  deep?: boolean;
  text: string;
}

export interface Word {
  id: string;
  text: string;
  weight: number;
  /** Text and weights of every earlier word at the moment this word was written. */
  signature: string;
}

export interface Generator {
  nextWord(words: readonly Word[], seedCount: number): string | null;
}

export interface BioState {
  words: readonly Word[];
  /** Erased words, most recent last. They return only while nothing before them has changed. */
  redo: readonly Word[];
  seedCount: number;
  atEnd: boolean;
  /** A weight changed since the last word was written. */
  fresh: boolean;
  /** First index added by the latest action; those words play the appear animation. */
  enterFrom: number;
  serial: number;
}
