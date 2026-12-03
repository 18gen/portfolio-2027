import type { Candidate, PoleId, Topic } from "./types";

export const SEED_TEXT = "I'm exploring the intersection of medicine, engineering, and farming.";

/** Variants of one fact share their opening words, so a sentence already begun can still be steered. */
export const CANDIDATES: readonly Candidate[] = [
  { fact: "waterloo", topics: { engineering: 1 }, base: 0.5, text: "I study CS at Waterloo." },
  { fact: "waterloo", topics: { engineering: 1 }, base: 0.5, deep: true, text: "I study computer science at the University of Waterloo." },
  { fact: "hamamatsu", topics: { medicine: 1 }, base: 0.5, lean: { future: 1 }, text: "In April 2027, I'll move into medicine." },
  {
    fact: "hamamatsu",
    topics: { medicine: 1 },
    base: 0.5,
    deep: true,
    lean: { future: 1 },
    text: "In April 2027, I'll transfer to Hamamatsu University School of Medicine.",
  },
  { fact: "farming", topics: { farming: 1 }, base: 0.5, lean: { personal: 0.4 }, text: "Farming is part of the picture too." },
  { fact: "hospital-ai", topics: { engineering: 1, medicine: 0.5 }, base: 0.25, lean: { future: 0.3 }, text: "I'm building AI for hospitals." },
  {
    fact: "hospital-ai",
    topics: { engineering: 1, medicine: 0.5 },
    base: 0.25,
    deep: true,
    lean: { future: 0.3 },
    text: "I'm building an AI system that runs inside a hospital.",
  },
  { fact: "community-medicine", topics: { medicine: 1 }, base: 0.25, lean: { personal: 1 }, text: "Community medicine matters to me." },
  {
    fact: "community-medicine",
    topics: { medicine: 1 },
    base: 0.25,
    deep: true,
    lean: { personal: 1, future: 0.3 },
    text: "I'm especially interested in community medicine, care that stays close to a region and its people.",
  },
  { fact: "connect", topics: { bridge: 1 }, base: 0.2, lean: { personal: 0.6, future: 0.8 }, text: "I want to connect these fields." },

  // Placeholders that only restate the facts above. Replace them with real sentences.
  { fact: "rural", topics: { medicine: 1, farming: 0.6 }, base: 0.22, lean: { future: 0.4 }, text: "Rural towns are where these fields meet most clearly." },
  {
    fact: "rural",
    topics: { medicine: 1, farming: 0.6 },
    base: 0.22,
    deep: true,
    lean: { future: 0.4 },
    text: "Rural towns, where doctors are few and farms are many, are where these fields meet most clearly.",
  },
  { fact: "ai-care", topics: { engineering: 1, medicine: 0.6 }, base: 0.21, lean: { future: 0.6 }, text: "I want AI to give clinicians more time, not less." },
  {
    fact: "ai-care",
    topics: { engineering: 1, medicine: 0.6 },
    base: 0.21,
    deep: true,
    lean: { future: 0.6 },
    text: "I want AI to give clinicians more time with patients, not more screens to fill in.",
  },
  { fact: "food", topics: { farming: 1, medicine: 0.4 }, base: 0.2, lean: { personal: 0.3 }, text: "Health starts long before the hospital, often with food." },
  {
    fact: "food",
    topics: { farming: 1, medicine: 0.4 },
    base: 0.2,
    deep: true,
    lean: { personal: 0.3 },
    text: "Health starts long before the hospital, often with the food on the table and the land it comes from.",
  },
  { fact: "people", topics: { medicine: 1 }, base: 0.19, lean: { personal: 1 }, text: "In medicine, I care most about the people behind the data." },
  {
    fact: "people",
    topics: { medicine: 1 },
    base: 0.19,
    deep: true,
    lean: { personal: 1 },
    text: "In medicine, I care most about the people behind the data, the ones a system is meant to help.",
  },
  { fact: "build", topics: { engineering: 1 }, base: 0.18, lean: { personal: 0.4 }, text: "I like building things people actually use." },
  {
    fact: "build",
    topics: { engineering: 1 },
    base: 0.18,
    deep: true,
    lean: { personal: 0.4 },
    text: "I like building software people actually use, and watching where it breaks in real life.",
  },
  { fact: "beginner", topics: { engineering: 0.5, medicine: 0.5 }, base: 0.17, lean: { personal: 0.7, future: 0.5 }, text: "Switching fields means being a beginner again." },
  {
    fact: "beginner",
    topics: { engineering: 0.5, medicine: 0.5 },
    base: 0.17,
    deep: true,
    lean: { personal: 0.7, future: 0.5 },
    text: "Moving from engineering into medicine means being a beginner again, and I'm looking forward to it.",
  },
  { fact: "why", topics: { bridge: 1 }, base: 0.16, lean: { personal: 0.8 }, text: "Each field answers a question the others leave open." },
  {
    fact: "why",
    topics: { bridge: 1 },
    base: 0.16,
    deep: true,
    lean: { personal: 0.8 },
    text: "Each field answers a question the others leave open, and I want to stand where they meet.",
  },
  { fact: "figuring", topics: { bridge: 1 }, base: 0.14, lean: { personal: 0.6 }, text: "I'm still figuring out how the pieces fit." },
  {
    fact: "figuring",
    topics: { bridge: 1 },
    base: 0.14,
    deep: true,
    lean: { personal: 0.6 },
    text: "I'm still figuring out how the pieces fit, and that is the part I enjoy most.",
  },
  { fact: "next", topics: { bridge: 0.5, medicine: 0.5, farming: 0.5 }, base: 0.12, lean: { future: 1 }, text: "Next, I want to test these ideas in real clinics." },
  {
    fact: "next",
    topics: { bridge: 0.5, medicine: 0.5, farming: 0.5 },
    base: 0.12,
    deep: true,
    lean: { future: 1 },
    text: "Next, I want to test these ideas in real clinics and on real farms, with the people who work there.",
  },
  { fact: "talk", topics: { bridge: 1 }, base: 0.1, lean: { personal: 0.3, future: 0.3 }, text: "If this overlaps with your work, I'd love to talk." },
  {
    fact: "talk",
    topics: { bridge: 1 },
    base: 0.1,
    deep: true,
    lean: { personal: 0.3, future: 0.3 },
    text: "If any of this overlaps with your work, in a hospital, a lab or a field, I'd love to talk.",
  },
];

/** Matched against a word's lowercase letters and digits. */
export const TOPIC_LEXICON: Readonly<Record<Topic, RegExp>> = {
  medicine:
    /^(medicine|medical|hamamatsu|community|care|region|people|april|2027|transfer|hospital|hospitals|clinicians|clinics|clinic|patients|doctors|health)$/,
  engineering: /^(engineering|cs|computer|science|waterloo|ai|system|building|study|hospital|hospitals|software|data|screens)$/,
  farming: /^(farming|farm|farms|agriculture|food|land|rural)$/,
  bridge: /^(intersection|exploring|connect|fields|meet|pieces|question)$/,
};

/** The tendency dial: how the text reads, not what it is about (that comes from picked words). */
export const POLES: readonly { id: PoleId; label: string; hint: string }[] = [
  { id: "concise", label: "Concise", hint: "shorter, plainer" },
  { id: "personal", label: "Personal", hint: "why it matters" },
  { id: "future", label: "Future", hint: "what comes next" },
];
