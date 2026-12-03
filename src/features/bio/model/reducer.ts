import { SEED_TEXT } from "./content";
import { signatureOf, splitWords } from "./text";
import type { BioState, Generator, PoleId, Word } from "./types";

/** Below this a tendency is treated as unset. */
const MIN_STRENGTH = 0.05;
/** Long enough to run any generator to its end. */
const ALL = 100_000;

export type BioAction =
  | { type: "setLength"; length: number }
  | { type: "changeLength"; delta: number }
  | { type: "toggleLink"; id: string }
  | { type: "clearLinks" }
  | { type: "setTendency"; pole: PoleId; strength: number; at: number }
  | { type: "removeTendency"; pole: PoleId }
  | { type: "reset" };

function appendNext(state: BioState, generator: Generator): BioState {
  const signature = signatureOf(state);
  const erased = state.redo.at(-1);
  if (erased?.signature === signature) {
    return { ...state, words: [...state.words, erased], redo: state.redo.slice(0, -1), atEnd: false };
  }

  const text = generator.nextWord(state);
  if (text === null) return { ...state, redo: [], atEnd: true };

  const word: Word = { id: `w${state.serial}`, text, signature };
  return { ...state, words: [...state.words, word], redo: [], serial: state.serial + 1, atEnd: false };
}

/** Picks on words that can never come back are dropped; picks on erased words wake up if they return. */
function prune(state: BioState): BioState {
  const alive = new Set([...state.words, ...state.redo].map((word) => word.id));
  const links = state.links.filter((id) => alive.has(id));
  return links.length === state.links.length ? state : { ...state, links };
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
  return prune(next);
}

/** The first sentence only; everything after it is written by the visitor. */
export function createInitialState(): BioState {
  const words = splitWords(SEED_TEXT).map((text, i): Word => ({ id: `s${i}`, text, signature: "" }));
  return { words, redo: [], links: [], tendencies: [], seedCount: words.length, atEnd: false, enterFrom: words.length, serial: 0 };
}

export function createBioReducer(generator: Generator) {
  return function bioReducer(state: BioState, action: BioAction): BioState {
    switch (action.type) {
      case "setLength":
        return action.length === state.words.length ? state : resize(state, action.length, generator);
      case "changeLength":
        return resize(state, state.words.length + action.delta, generator);
      case "toggleLink": {
        const links = state.links.includes(action.id)
          ? state.links.filter((id) => id !== action.id)
          : [...state.links, action.id];
        return { ...state, links, atEnd: false };
      }
      case "clearLinks":
        return state.links.length ? { ...state, links: [], atEnd: false } : state;
      case "setTendency": {
        const rest = state.tendencies.filter((t) => t.pole !== action.pole);
        const tendencies =
          action.strength < MIN_STRENGTH ? rest : [...rest, { pole: action.pole, strength: action.strength, at: action.at }];
        return { ...state, tendencies, atEnd: false };
      }
      case "removeTendency":
        return { ...state, tendencies: state.tendencies.filter((t) => t.pole !== action.pole), atEnd: false };
      case "reset":
        return createInitialState();
    }
  };
}

/** How many erased words would come back unchanged; they are shown as ghost text. */
export function ghostCount(state: BioState): number {
  return state.redo.at(-1)?.signature === signatureOf(state) ? state.redo.length : 0;
}

/** Everything that would be written from here with the current picks and tendencies. */
export function projectAhead(state: BioState, generator: Generator): readonly Word[] {
  return resize(state, ALL, generator).words.slice(state.words.length);
}
