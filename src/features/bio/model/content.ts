import type { Candidate, Topic } from "./types";

export const SEED_TEXT = "I'm exploring the intersection of medicine, engineering, and farming.";

/** Variants of one fact share their opening words, so new weights can still steer a sentence already begun. */
export const CANDIDATES: readonly Candidate[] = [
  { fact: "waterloo", topics: { engineering: 1 }, base: 0.5, text: "I study CS at Waterloo." },
  {
    fact: "waterloo",
    topics: { engineering: 1 },
    base: 0.5,
    deep: true,
    text: "I study computer science at the University of Waterloo.",
  },
  { fact: "hamamatsu", topics: { medicine: 1 }, base: 0.5, text: "In April 2027, I'll move into medicine." },
  {
    fact: "hamamatsu",
    topics: { medicine: 1 },
    base: 0.5,
    deep: true,
    text: "In April 2027, I'll transfer to Hamamatsu University School of Medicine.",
  },
  { fact: "farming", topics: { farming: 1 }, base: 0.5, text: "Farming is part of the picture too." },
  {
    fact: "hospital-ai",
    topics: { engineering: 1, medicine: 0.5 },
    base: 0.25,
    text: "I'm building AI for hospitals.",
  },
  {
    fact: "hospital-ai",
    topics: { engineering: 1, medicine: 0.5 },
    base: 0.25,
    deep: true,
    text: "I'm building an AI system that runs inside a hospital.",
  },
  { fact: "community-medicine", topics: { medicine: 1 }, base: 0.25, text: "Community medicine matters to me." },
  {
    fact: "community-medicine",
    topics: { medicine: 1 },
    base: 0.25,
    deep: true,
    text: "I'm especially interested in community medicine, care that stays close to a region and its people.",
  },
  { fact: "connect", topics: { bridge: 1 }, base: 0.2, text: "I want to connect these fields." },
];

/** Matched against a word's lowercase letters and digits. */
export const TOPIC_LEXICON: Readonly<Record<Topic, RegExp>> = {
  medicine:
    /^(medicine|medical|hamamatsu|community|care|region|people|april|2027|transfer|hospital|hospitals)$/,
  engineering: /^(engineering|cs|computer|science|waterloo|ai|system|building|study|hospital|hospitals)$/,
  farming: /^(farming|farm|farms|agriculture)$/,
  bridge: /^(intersection|exploring|connect|fields)$/,
};

/** First-visit demo: weight this word up, step back to just after `rewindAfter`, then write again. */
export const DEMO = { word: "medicine,", weight: 0.85, rewindAfter: "I'll" } as const;
