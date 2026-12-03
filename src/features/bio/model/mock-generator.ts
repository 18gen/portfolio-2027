import { CANDIDATES, TOPIC_LEXICON } from "./content";
import { endsSentence, splitWords } from "./text";
import type { Candidate, Draft, FactId, Generator, PoleId, Topic } from "./types";

/** How strongly one picked word pulls its topics. */
const PICK_PULL = 0.35;
const TOPIC_STRENGTH = 1.2;
const LEAN_STRENGTH = 0.7;
const CONCISE_STRENGTH = 0.9;
const DEPTH_THRESHOLD = 0.12;
const DEPTH_BONUS = 0.3;
const MIN_START_SCORE = 0.05;

const TOPICS = Object.keys(TOPIC_LEXICON) as Topic[];

interface Sentence extends Candidate {
  words: readonly string[];
}

const SENTENCES: readonly Sentence[] = CANDIDATES.map((candidate) => ({
  ...candidate,
  words: splitWords(candidate.text),
}));

function topicsOf(text: string): Topic[] {
  const key = text.toLowerCase().replace(/[^a-z0-9]/g, "");
  return TOPICS.filter((topic) => TOPIC_LEXICON[topic].test(key));
}

function focusOf({ words, links }: Draft): Record<Topic, number> {
  const focus = Object.fromEntries(TOPICS.map((topic) => [topic, 0])) as Record<Topic, number>;
  const picked = new Set(links);
  for (const word of words) {
    if (picked.has(word.id)) for (const topic of topicsOf(word.text)) focus[topic] += PICK_PULL;
  }
  return focus;
}

const strengthOf = ({ tendencies }: Draft, pole: PoleId) => tendencies.find((t) => t.pole === pole)?.strength ?? 0;

/** Facts already written as whole sentences, and the words of the sentence in progress. */
function progressOf(words: Draft["words"], seedCount: number) {
  const used = new Set<FactId>();
  let current: string[] = [];
  for (const word of words.slice(seedCount)) {
    current.push(word.text);
    if (!endsSentence(word.text)) continue;
    const done = SENTENCES.find((sentence) => sentence.words.join(" ") === current.join(" "));
    if (done) used.add(done.fact);
    current = [];
  }
  return { used, current };
}

function scoreOf(sentence: Sentence, focus: Record<Topic, number>, draft: Draft): number {
  const pull = TOPICS.reduce((sum, topic) => sum + (sentence.topics[topic] ?? 0) * focus[topic], 0);
  const depth = sentence.deep
    ? (pull > DEPTH_THRESHOLD ? DEPTH_BONUS : -DEPTH_BONUS) - strengthOf(draft, "concise") * CONCISE_STRENGTH
    : 0;
  const lean =
    ((sentence.lean?.personal ?? 0) * strengthOf(draft, "personal") + (sentence.lean?.future ?? 0) * strengthOf(draft, "future")) *
    LEAN_STRENGTH;
  return sentence.base + pull * TOPIC_STRENGTH + depth + lean;
}

function continues(sentence: Sentence, current: readonly string[]): boolean {
  return sentence.words.length > current.length && current.every((word, i) => sentence.words[i] === word);
}

/** Stand-in for an LLM: continues the best-scoring hand-written sentence, deterministically. */
export const mockGenerator: Generator = {
  nextWord(draft) {
    const focus = focusOf(draft);
    const { used, current } = progressOf(draft.words, draft.seedCount);

    let best: { sentence: Sentence; score: number } | null = null;
    for (const sentence of SENTENCES) {
      if (used.has(sentence.fact) || !continues(sentence, current)) continue;
      const score = scoreOf(sentence, focus, draft);
      if (current.length === 0 && score <= MIN_START_SCORE) continue;
      if (!best || score > best.score + 1e-9) best = { sentence, score };
    }

    return best ? best.sentence.words[current.length] : null;
  },
};
