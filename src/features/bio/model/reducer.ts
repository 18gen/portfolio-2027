import { SEED_TEXT } from "./content";
import { endsSentence, signatureOf, splitWords } from "./text";
import type { BioState, Generator, Word } from "./types";
import { clamp01, DEFAULT_WEIGHT } from "./weights";

const INITIAL_SENTENCES = 3;

export type BioAction =
  | { type: "setWeight"; index: number; weight: number }
  | { type: "nudgeWeight"; index: number; delta: number }
  | { type: "setLength"; length: number }
  | { type: "changeLength"; delta: number }
  | { type: "reset" }
  | { type: "restore"; state: BioState };

function writtenSentences(state: BioState): number {
  return state.words.slice(state.seedCount).filter((word) => endsSentence(word.text)).length;
}

function appendNext(state: BioState, generator: Generator): BioState {
  const signature = signatureOf(state.words);
  const erased = state.redo.at(-1);
  if (erased?.signature === signature) {
    return { ...state, words: [...state.words, erased], redo: state.redo.slice(0, -1), fresh: false, atEnd: false };
  }

  const text = generator.nextWord(state.words, state.seedCount);
  if (text === null) return { ...state, redo: [], atEnd: true };

  const word: Word = { id: `w${state.serial}`, text, weight: DEFAULT_WEIGHT, signature };
  return {
    ...state,
    words: [...state.words, word],
    redo: [],
    serial: state.serial + 1,
    fresh: false,
    atEnd: false,
  };
}

function resize(state: BioState, length: number, generator: Generator): BioState {
  const target = Math.max(state.seedCount, Math.floor(length));
  let next: BioState = { ...state, enterFrom: Math.min(state.words.length, target) };
  while (next.words.length > target) {
    const last = next.words[next.words.length - 1];
    next = { ...next, words: next.words.slice(0, -1), redo: [...next.redo, last], atEnd: false };
  }
  while (next.words.length < target && !next.atEnd) {
    next = appendNext(next, generator);
  }
  return next;
}

function withWeight(state: BioState, index: number, value: number): BioState {
  const word = state.words[index];
  const weight = clamp01(value);
  if (!word || word.weight === weight) return state;
  const words = state.words.with(index, { ...word, weight });
  const changed = word.weight.toFixed(2) !== weight.toFixed(2);
  return { ...state, words, fresh: state.fresh || changed, atEnd: state.atEnd && !changed };
}

export function createInitialState(generator: Generator): BioState {
  const seed = splitWords(SEED_TEXT).map(
    (text, i): Word => ({ id: `s${i}`, text, weight: DEFAULT_WEIGHT, signature: "" }),
  );
  let state: BioState = {
    words: seed,
    redo: [],
    seedCount: seed.length,
    atEnd: false,
    fresh: false,
    enterFrom: 0,
    serial: 0,
  };
  while (writtenSentences(state) < INITIAL_SENTENCES && !state.atEnd) {
    state = appendNext(state, generator);
  }
  return { ...state, atEnd: false, enterFrom: state.words.length };
}

export function createBioReducer(generator: Generator) {
  return function bioReducer(state: BioState, action: BioAction): BioState {
    switch (action.type) {
      case "setWeight":
        return withWeight(state, action.index, action.weight);
      case "nudgeWeight": {
        const current = state.words[action.index]?.weight ?? DEFAULT_WEIGHT;
        return withWeight(state, action.index, Math.round((current + action.delta) * 100) / 100);
      }
      case "setLength":
        return resize(state, action.length, generator);
      case "changeLength":
        return resize(state, state.words.length + action.delta, generator);
      case "reset":
        return createInitialState(generator);
      case "restore":
        return { ...action.state, enterFrom: action.state.words.length };
    }
  };
}
